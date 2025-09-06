import express from 'express';
import OpenAI from 'openai';
import database from '../database/database';
import Joi from 'joi';

const router = express.Router();

// Esquemas de validación
const generateContentSchema = Joi.object({
  sub_subtopic_id: Joi.number().integer().positive().required(),
  prompt: Joi.string().min(10).max(1000).optional(),
  language: Joi.string().valid('es', 'en').default('es')
});

const saveAIConfigSchema = Joi.object({
  apiKey: Joi.string().min(20).required(),
  model: Joi.string().valid('gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo-preview').default('gpt-3.5-turbo'),
  maxTokens: Joi.number().integer().min(100).max(4000).default(2000),
  temperature: Joi.number().min(0).max(2).default(0.7)
});

// GET /api/ai/config - Obtener configuración de IA
router.get('/config', async (req, res) => {
  try {
    const config = await database.getAIConfig();
    
    res.json({
      success: true,
      data: config || {
        apiKey: '',
        model: 'gpt-3.5-turbo',
        maxTokens: 2000,
        temperature: 0.7
      }
    });
  } catch (error) {
    console.error('Error obteniendo configuración de IA:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener la configuración de IA'
    });
  }
});

// POST /api/ai/config - Guardar configuración de IA
router.post('/config', async (req, res) => {
  try {
    const { error, value } = saveAIConfigSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    await database.saveAIConfig(value);

    res.json({
      success: true,
      message: 'Configuración de IA guardada exitosamente'
    });
  } catch (error) {
    console.error('Error guardando configuración de IA:', error);
    res.status(500).json({
      success: false,
      error: 'Error al guardar la configuración de IA'
    });
  }
});

// POST /api/ai/generate - Generar contenido con IA
router.post('/generate', async (req, res) => {
  try {
    const { error, value } = generateContentSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Obtener configuración de IA
    const aiConfig = await database.getAIConfig();
    
    if (!aiConfig || !aiConfig.api_key) {
      return res.status(400).json({
        success: false,
        error: 'Configuración de IA no encontrada. Por favor, configura tu API key primero.'
      });
    }

    // Obtener información del sub-subtema
    const subSubtopicInfo = await database.get(`
      SELECT sst.*, st.title as subtopic_title, t.title as topic_title, s.name as subject_name
      FROM sub_subtopics sst
      JOIN subtopics st ON sst.subtopic_id = st.id
      JOIN topics t ON st.topic_id = t.id
      JOIN subjects s ON t.subject_id = s.id
      WHERE sst.id = ?
    `, [value.sub_subtopic_id]);

    if (!subSubtopicInfo) {
      return res.status(404).json({
        success: false,
        error: 'Sub-subtema no encontrado'
      });
    }

    // Inicializar OpenAI
    const openai = new OpenAI({
      apiKey: aiConfig.api_key
    });

    // Crear prompt personalizado
    const systemPrompt = value.language === 'es' 
      ? `Eres un tutor universitario experto. Tu tarea es crear contenido educativo detallado y bien estructurado en formato Markdown para estudiantes universitarios.

INSTRUCCIONES:
- Usa formato Markdown para estructurar el contenido
- Incluye títulos, subtítulos, listas, código si es necesario
- El contenido debe ser académico pero accesible
- Incluye ejemplos prácticos cuando sea apropiado
- Usa emojis moderadamente para hacer el contenido más atractivo
- Estructura el contenido de manera lógica y progresiva
- Incluye secciones como: Introducción, Conceptos Clave, Ejemplos, Ejercicios, Resumen

FORMATO REQUERIDO:
- Usa # para títulos principales
- Usa ## para subtítulos
- Usa ### para subsecciones
- Usa **texto** para negritas
- Usa *texto* para cursivas
- Usa - para listas
- Usa \`\`\` para bloques de código
- Usa > para citas o notas importantes`

      : `You are an expert university tutor. Your task is to create detailed and well-structured educational content in Markdown format for university students.

INSTRUCTIONS:
- Use Markdown format to structure the content
- Include titles, subtitles, lists, code if necessary
- Content should be academic but accessible
- Include practical examples when appropriate
- Use emojis moderately to make content more attractive
- Structure content logically and progressively
- Include sections like: Introduction, Key Concepts, Examples, Exercises, Summary

REQUIRED FORMAT:
- Use # for main titles
- Use ## for subtitles
- Use ### for subsections
- Use **text** for bold
- Use *text* for italics
- Use - for lists
- Use \`\`\` for code blocks
- Use > for quotes or important notes`;

    const userPrompt = value.prompt || (value.language === 'es'
      ? `Genera contenido educativo completo para el sub-subtema: "${subSubtopicInfo.title}"

Contexto:
- Materia: ${subSubtopicInfo.subject_name}
- Tema: ${subSubtopicInfo.topic_title}
- Subtema: ${subSubtopicInfo.subtopic_title}
- Sub-subtema: ${subSubtopicInfo.title}
${subSubtopicInfo.description ? `- Descripción: ${subSubtopicInfo.description}` : ''}

Crea contenido educativo detallado que cubra todos los aspectos importantes de este sub-subtema.`
      : `Generate complete educational content for the sub-subtopic: "${subSubtopicInfo.title}"

Context:
- Subject: ${subSubtopicInfo.subject_name}
- Topic: ${subSubtopicInfo.topic_title}
- Subtopic: ${subSubtopicInfo.subtopic_title}
- Sub-subtopic: ${subSubtopicInfo.title}
${subSubtopicInfo.description ? `- Description: ${subSubtopicInfo.description}` : ''}

Create detailed educational content that covers all important aspects of this sub-subtopic.`);

    // Generar contenido con IA
    const completion = await openai.chat.completions.create({
      model: aiConfig.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: aiConfig.max_tokens,
      temperature: aiConfig.temperature
    });

    const generatedContent = completion.choices[0]?.message?.content;

    if (!generatedContent) {
      return res.status(500).json({
        success: false,
        error: 'No se pudo generar contenido con IA'
      });
    }

    // Guardar contenido temporal
    await database.saveTemporaryContent(value.sub_subtopic_id, generatedContent);

    res.json({
      success: true,
      data: {
        content: generatedContent,
        sub_subtopic_id: value.sub_subtopic_id,
        sub_subtopic_title: subSubtopicInfo.title,
        tokens_used: completion.usage?.total_tokens || 0
      },
      message: 'Contenido generado exitosamente'
    });

  } catch (error: any) {
    console.error('Error generando contenido con IA:', error);
    
    if (error.code === 'invalid_api_key') {
      return res.status(400).json({
        success: false,
        error: 'API key de OpenAI inválida. Por favor, verifica tu configuración.'
      });
    }
    
    if (error.code === 'insufficient_quota') {
      return res.status(400).json({
        success: false,
        error: 'Cuota de API insuficiente. Por favor, verifica tu plan de OpenAI.'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Error al generar contenido con IA',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/ai/improve - Mejorar contenido existente
router.post('/improve', async (req, res) => {
  try {
    const { error, value } = Joi.object({
      sub_subtopic_id: Joi.number().integer().positive().required(),
      current_content: Joi.string().required(),
      improvement_type: Joi.string().valid('expand', 'simplify', 'add_examples', 'add_exercises').required(),
      language: Joi.string().valid('es', 'en').default('es')
    }).validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Obtener configuración de IA
    const aiConfig = await database.getAIConfig();
    
    if (!aiConfig || !aiConfig.api_key) {
      return res.status(400).json({
        success: false,
        error: 'Configuración de IA no encontrada. Por favor, configura tu API key primero.'
      });
    }

    // Inicializar OpenAI
    const openai = new OpenAI({
      apiKey: aiConfig.api_key
    });

    const improvementPrompts = {
      expand: value.language === 'es' 
        ? 'Expande este contenido educativo agregando más detalles, explicaciones profundas y información adicional relevante:'
        : 'Expand this educational content by adding more details, in-depth explanations and additional relevant information:',
      simplify: value.language === 'es'
        ? 'Simplifica este contenido educativo haciéndolo más fácil de entender para estudiantes principiantes:'
        : 'Simplify this educational content making it easier to understand for beginner students:',
      add_examples: value.language === 'es'
        ? 'Mejora este contenido educativo agregando ejemplos prácticos, casos de uso y aplicaciones reales:'
        : 'Improve this educational content by adding practical examples, use cases and real applications:',
      add_exercises: value.language === 'es'
        ? 'Mejora este contenido educativo agregando ejercicios, preguntas de práctica y actividades de aprendizaje:'
        : 'Improve this educational content by adding exercises, practice questions and learning activities:'
    };

    const systemPrompt = value.language === 'es'
      ? 'Eres un tutor universitario experto. Mejora el contenido educativo manteniendo el formato Markdown y la estructura existente.'
      : 'You are an expert university tutor. Improve the educational content while maintaining the Markdown format and existing structure.';

    const completion = await openai.chat.completions.create({
      model: aiConfig.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `${improvementPrompts[value.improvement_type as keyof typeof improvementPrompts]}\n\n${value.current_content}` }
      ],
      max_tokens: aiConfig.max_tokens,
      temperature: aiConfig.temperature
    });

    const improvedContent = completion.choices[0]?.message?.content;

    if (!improvedContent) {
      return res.status(500).json({
        success: false,
        error: 'No se pudo mejorar el contenido con IA'
      });
    }

    // Guardar contenido temporal mejorado
    await database.saveTemporaryContent(value.sub_subtopic_id, improvedContent);

    res.json({
      success: true,
      data: {
        content: improvedContent,
        sub_subtopic_id: value.sub_subtopic_id,
        improvement_type: value.improvement_type,
        tokens_used: completion.usage?.total_tokens || 0
      },
      message: 'Contenido mejorado exitosamente'
    });

  } catch (error: any) {
    console.error('Error mejorando contenido con IA:', error);
    res.status(500).json({
      success: false,
      error: 'Error al mejorar el contenido con IA',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
