import express from 'express';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import database from '../database/database';
import Joi from 'joi';

const router = express.Router();

// --- Tipos para validación --- //
type ImprovementType = 'expand' | 'simplify' | 'add_examples' | 'add_exercises';

// --- Esquemas de Validación --- //
const generateContentSchema = Joi.object({
  sub_subtopic_id: Joi.number().integer().positive().required(),
  prompt: Joi.string().min(10).max(1000).optional(),
  language: Joi.string().valid('es', 'en').default('es')
});

const improveContentSchema = Joi.object({
  sub_subtopic_id: Joi.number().integer().positive().required(),
  current_content: Joi.string().required(),
  improvement_type: Joi.string().valid('expand', 'simplify', 'add_examples', 'add_exercises').required(),
  language: Joi.string().valid('es', 'en').default('es')
});

// FINAL FIX: The .uri() validation was too strict and failed on empty strings. Removed it.
const saveAIConfigSchema = Joi.object({
  provider: Joi.string().valid('google', 'openrouter').required(),
  api_key: Joi.string().trim().allow('').default(''),
  model: Joi.string().trim().allow('').default('gemini-1.5-pro-latest'),
  max_tokens: Joi.number().integer().min(100).max(16000).default(4096),
  temperature: Joi.number().min(0).max(2).default(0.7),
  base_url: Joi.string().trim().allow('').default('') // The strict .uri() validation was the cause of the 400 error.
});

// --- Rutas de Configuración --- //

router.get('/config', async (req, res) => {
  try {
    const config = await database.getAIConfig();
    res.json({ success: true, data: config });
  } catch (error) {
    console.error('Error obteniendo configuración de IA:', error);
    res.status(500).json({ success: false, error: 'Error al obtener la configuración de IA' });
  }
});

router.post('/config', async (req, res) => {
  try {
    const { error, value } = saveAIConfigSchema.validate(req.body);
    
    if (error) {
      console.error("Joi validation failed:", error.details[0].message);
      return res.status(400).json({ success: false, error: 'Datos inválidos', details: error.details[0].message });
    }

    await database.saveAIConfig(value);
    res.json({ success: true, message: 'Configuración de IA guardada exitosamente' });

  } catch (error) {
    console.error('Error guardando configuración de IA:', error);
    res.status(500).json({ success: false, error: 'Error al guardar la configuración de IA' });
  }
});

// --- Rutas de Generación de Contenido --- //

const getSubSubtopicInfo = (id: number) => {
  return database.get(`
    SELECT sst.*, st.title as subtopic_title, t.title as topic_title, s.name as subject_name
    FROM sub_subtopics sst
    JOIN subtopics st ON sst.subtopic_id = st.id
    JOIN topics t ON st.topic_id = t.id
    JOIN subjects s ON t.subject_id = s.id
    WHERE sst.id = ?
  `, [id]);
};

const getSystemPrompt = (language: string) => language === 'es'
  ? `Eres un tutor universitario experto. Tu tarea es crear contenido educativo detallado y bien estructurado en formato Markdown para estudiantes universitarios.\n\nINSTRUCCIONES:\n- Usa formato Markdown (títulos, listas, negritas, etc.)\n- El contenido debe ser académico pero accesible.\n- Incluye ejemplos prácticos cuando sea apropiado.\n- Estructura el contenido de manera lógica: Introducción, Conceptos Clave, Ejemplos, Resumen.`
  : `You are an expert university tutor. Your task is to create detailed, well-structured educational content in Markdown for university students.\n\nINSTRUCTIONS:\n- Use Markdown format (headings, lists, bold, etc.)\n- The content should be academic yet accessible.\n- Include practical examples where appropriate.\n- Structure the content logically: Introduction, Key Concepts, Examples, Summary.`;

router.post('/generate', async (req, res) => {
  try {
    const { error, value } = generateContentSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, error: 'Datos inválidos', details: error.details[0].message });

    const aiConfig = await database.getAIConfig();
    if (!aiConfig?.api_key) return res.status(400).json({ success: false, error: 'Configuración de IA no encontrada o API key no definida.' });

    const subSubtopicInfo = await getSubSubtopicInfo(value.sub_subtopic_id);
    if (!subSubtopicInfo) return res.status(404).json({ success: false, error: 'Sub-subtema no encontrado' });

    const systemPrompt = getSystemPrompt(value.language);
    const userPrompt = value.prompt || (value.language === 'es'
      ? `Genera contenido educativo completo para el sub-subtema: "${subSubtopicInfo.title}"\nContexto: Materia: ${subSubtopicInfo.subject_name}, Tema: ${subSubtopicInfo.topic_title}, Subtema: ${subSubtopicInfo.subtopic_title}`
      : `Generate complete educational content for the sub-subtopic: "${subSubtopicInfo.title}"\nContext: Subject: ${subSubtopicInfo.subject_name}, Topic: ${subSubtopicInfo.topic_title}, Subtopic: ${subSubtopicInfo.subtopic_title}`);

    let generatedContent: string | null | undefined;

    if (aiConfig.provider === 'google') {
      const genAI = new GoogleGenerativeAI(aiConfig.api_key);
      const model = genAI.getGenerativeModel({ model: aiConfig.model || 'gemini-pro' });
      const fullPrompt = `${systemPrompt}\n\n---TAREA---\n\n${userPrompt}`;
      const result = await model.generateContent(fullPrompt);
      generatedContent = result.response.text();

    } else { // OpenAI y OpenRouter
      const openai = new OpenAI({
        apiKey: aiConfig.api_key,
        baseURL: aiConfig.provider === 'openrouter' ? aiConfig.base_url : undefined
      });
      const completion = await openai.chat.completions.create({
        model: aiConfig.model || 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: aiConfig.max_tokens,
        temperature: aiConfig.temperature
      });
      generatedContent = completion.choices[0]?.message?.content;
    }

    if (!generatedContent) return res.status(500).json({ success: false, error: 'No se pudo generar contenido con IA' });

    await database.saveTemporaryContent(value.sub_subtopic_id, generatedContent);

    res.json({ success: true, data: { content: generatedContent, sub_subtopic_id: value.sub_subtopic_id }, message: 'Contenido generado exitosamente' });

  } catch (error: any) {
    console.error('Error generando contenido con IA:', error);
    res.status(500).json({ success: false, error: 'Error al generar contenido', details: error.message });
  }
});

router.post('/improve', async (req, res) => {
  try {
    const { error, value } = improveContentSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, error: 'Datos inválidos', details: error.details[0].message });

    const aiConfig = await database.getAIConfig();
    if (!aiConfig?.api_key) return res.status(400).json({ success: false, error: 'Configuración de IA no encontrada o API key no definida.' });

    const improvementPrompts: Record<ImprovementType, string> = {
      expand: value.language === 'es' ? 'Expande este contenido agregando más detalles y explicaciones profundas:' : 'Expand this content by adding more details and in-depth explanations:',
      simplify: value.language === 'es' ? 'Simplifica este contenido para que sea más fácil de entender:' : 'Simplify this content to make it easier to understand:',
      add_examples: value.language === 'es' ? 'Agrega ejemplos prácticos y casos de uso a este contenido:' : 'Add practical examples and use cases to this content:',
      add_exercises: value.language === 'es' ? 'Agrega ejercicios de práctica al final de este contenido:' : 'Add practice exercises to the end of this content:'
    };
    
    const improvementType = value.improvement_type as ImprovementType;
    const userPrompt = `${improvementPrompts[improvementType]}\n\n---CONTENIDO ACTUAL---\n\n${value.current_content}`;
    const systemPrompt = value.language === 'es' ? 'Eres un tutor experto. Mejora el siguiente contenido educativo manteniendo el formato Markdown.' : 'You are an expert tutor. Improve the following educational content, maintaining Markdown format.';

    let improvedContent: string | null | undefined;

    if (aiConfig.provider === 'google') {
      const genAI = new GoogleGenerativeAI(aiConfig.api_key);
      const model = genAI.getGenerativeModel({ model: aiConfig.model || 'gemini-pro' });
      const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;
      const result = await model.generateContent(fullPrompt);
      improvedContent = result.response.text();

    } else { // OpenAI y OpenRouter
      const openai = new OpenAI({
        apiKey: aiConfig.api_key,
        baseURL: aiConfig.provider === 'openrouter' ? aiConfig.base_url : undefined
      });
      const completion = await openai.chat.completions.create({
        model: aiConfig.model || 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: aiConfig.max_tokens,
        temperature: aiConfig.temperature
      });
      improvedContent = completion.choices[0]?.message?.content;
    }

    if (!improvedContent) return res.status(500).json({ success: false, error: 'No se pudo mejorar el contenido con IA' });

    await database.saveTemporaryContent(value.sub_subtopic_id, improvedContent);

    res.json({ success: true, data: { content: improvedContent, sub_subtopic_id: value.sub_subtopic_id }, message: 'Contenido mejorado exitosamente' });

  } catch (error: any) {
    console.error('Error mejorando contenido con IA:', error);
    res.status(500).json({ success: false, error: 'Error al mejorar el contenido', details: error.message });
  }
});

export default router;
