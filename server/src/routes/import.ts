import express from 'express';
import database from '../database/database';
import { TemarioParser } from '../utils/temarioParser';
import Joi from 'joi';

const router = express.Router();

// Esquema de validación
const importTemarioSchema = Joi.object({
  subject_id: Joi.number().integer().positive().required(),
  temario_text: Joi.string().min(10).required()
});

// POST /api/import/temario - Importar temario desde texto
router.post('/temario', async (req, res) => {
  try {
    const { error, value } = importTemarioSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Verificar que la materia existe
    const subject = await database.get(
      'SELECT * FROM subjects WHERE id = ?',
      [value.subject_id]
    );

    if (!subject) {
      return res.status(404).json({
        success: false,
        error: 'Materia no encontrada'
      });
    }

    // Parsear el temario
    const parsedTemario = TemarioParser.parseTemario(value.temario_text);
    
    // Validar el temario
    const validation = TemarioParser.validateTemario(parsedTemario);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Temario inválido',
        details: validation.errors
      });
    }

    // Obtener estadísticas
    const stats = TemarioParser.getStatistics(parsedTemario);

    // Limpiar contenido existente de la materia
    await database.run(`
      DELETE FROM content WHERE sub_subtopic_id IN (
        SELECT sst.id FROM sub_subtopics sst
        JOIN subtopics st ON sst.subtopic_id = st.id
        JOIN topics t ON st.topic_id = t.id
        WHERE t.subject_id = ?
      )
    `, [value.subject_id]);

    await database.run(`
      DELETE FROM sub_subtopics WHERE subtopic_id IN (
        SELECT st.id FROM subtopics st
        JOIN topics t ON st.topic_id = t.id
        WHERE t.subject_id = ?
      )
    `, [value.subject_id]);

    await database.run(`
      DELETE FROM subtopics WHERE topic_id IN (
        SELECT id FROM topics WHERE subject_id = ?
      )
    `, [value.subject_id]);

    await database.run('DELETE FROM topics WHERE subject_id = ?', [value.subject_id]);

    // Insertar el nuevo temario
    let topicOrder = 0;
    for (const topic of parsedTemario.topics) {
      const topicResult = await database.run(
        'INSERT INTO topics (subject_id, title, description, order_index) VALUES (?, ?, ?, ?)',
        [value.subject_id, topic.title, '', topicOrder++]
      );

      let subtopicOrder = 0;
      for (const subtopic of topic.subtopics) {
        const subtopicResult = await database.run(
          'INSERT INTO subtopics (topic_id, title, description, order_index) VALUES (?, ?, ?, ?)',
          [topicResult.lastID, subtopic.title, '', subtopicOrder++]
        );

        let subSubtopicOrder = 0;
        for (const subSubtopic of subtopic.sub_subtopics) {
          await database.run(
            'INSERT INTO sub_subtopics (subtopic_id, title, description, order_index) VALUES (?, ?, ?, ?)',
            [subtopicResult.lastID, subSubtopic.title, '', subSubtopicOrder++]
          );
        }
      }
    }

    res.json({
      success: true,
      message: 'Temario importado exitosamente',
      data: {
        statistics: stats,
        topics_created: parsedTemario.topics.length
      }
    });

  } catch (error) {
    console.error('Error importando temario:', error);
    res.status(500).json({
      success: false,
      error: 'Error al importar el temario'
    });
  }
});

// POST /api/import/validate - Validar temario sin importar
router.post('/validate', async (req, res) => {
  try {
    const { error, value } = Joi.object({
      temario_text: Joi.string().min(10).required()
    }).validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Parsear el temario
    const parsedTemario = TemarioParser.parseTemario(value.temario_text);
    
    // Validar el temario
    const validation = TemarioParser.validateTemario(parsedTemario);
    
    // Obtener estadísticas
    const stats = TemarioParser.getStatistics(parsedTemario);

    res.json({
      success: true,
      data: {
        valid: validation.valid,
        errors: validation.errors,
        statistics: stats,
        preview: parsedTemario
      }
    });

  } catch (error) {
    console.error('Error validando temario:', error);
    res.status(500).json({
      success: false,
      error: 'Error al validar el temario'
    });
  }
});

export default router;

