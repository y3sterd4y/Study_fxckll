import express from 'express';
import database from '../database/database';
import Joi from 'joi';

const router = express.Router();

// Esquemas de validación
const createTopicSchema = Joi.object({
  subject_id: Joi.number().integer().positive().required(),
  title: Joi.string().min(1).max(200).required(),
  description: Joi.string().max(500).optional(),
  order_index: Joi.number().integer().min(0).optional()
});

const createSubtopicSchema = Joi.object({
  topic_id: Joi.number().integer().positive().required(),
  title: Joi.string().min(1).max(200).required(),
  description: Joi.string().max(500).optional(),
  order_index: Joi.number().integer().min(0).optional()
});

const updateTopicSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional(),
  description: Joi.string().max(500).optional(),
  order_index: Joi.number().integer().min(0).optional()
});

const updateSubtopicSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional(),
  description: Joi.string().max(500).optional(),
  order_index: Joi.number().integer().min(0).optional()
});

// ========== RUTAS PARA TEMAS ==========

// POST /api/topics - Crear un nuevo tema
router.post('/', async (req, res) => {
  try {
    const { error, value } = createTopicSchema.validate(req.body);
    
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

    const result = await database.run(
      'INSERT INTO topics (subject_id, title, description, order_index) VALUES (?, ?, ?, ?)',
      [value.subject_id, value.title, value.description || '', value.order_index || 0]
    );

    const newTopic = await database.get(
      'SELECT * FROM topics WHERE id = ?',
      [result.lastID]
    );

    res.status(201).json({
      success: true,
      data: newTopic,
      message: 'Tema creado exitosamente'
    });
  } catch (error) {
    console.error('Error creando tema:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear el tema'
    });
  }
});

// PUT /api/topics/:id - Actualizar un tema
router.put('/:id', async (req, res) => {
  try {
    const topicId = parseInt(req.params.id);
    
    if (isNaN(topicId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de tema inválido'
      });
    }

    const { error, value } = updateTopicSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Verificar que el tema existe
    const existingTopic = await database.get(
      'SELECT * FROM topics WHERE id = ?',
      [topicId]
    );

    if (!existingTopic) {
      return res.status(404).json({
        success: false,
        error: 'Tema no encontrado'
      });
    }

    // Construir la consulta de actualización dinámicamente
    const updates: string[] = [];
    const values: any[] = [];

    if (value.title !== undefined) {
      updates.push('title = ?');
      values.push(value.title);
    }
    if (value.description !== undefined) {
      updates.push('description = ?');
      values.push(value.description);
    }
    if (value.order_index !== undefined) {
      updates.push('order_index = ?');
      values.push(value.order_index);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No hay datos para actualizar'
      });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(topicId);

    await database.run(
      `UPDATE topics SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const updatedTopic = await database.get(
      'SELECT * FROM topics WHERE id = ?',
      [topicId]
    );

    res.json({
      success: true,
      data: updatedTopic,
      message: 'Tema actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error actualizando tema:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar el tema'
    });
  }
});

// DELETE /api/topics/:id - Eliminar un tema
router.delete('/:id', async (req, res) => {
  try {
    const topicId = parseInt(req.params.id);
    
    if (isNaN(topicId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de tema inválido'
      });
    }

    // Verificar que el tema existe
    const existingTopic = await database.get(
      'SELECT * FROM topics WHERE id = ?',
      [topicId]
    );

    if (!existingTopic) {
      return res.status(404).json({
        success: false,
        error: 'Tema no encontrado'
      });
    }

    // Eliminar el tema (esto eliminará en cascada todos los subtemas)
    await database.run('DELETE FROM topics WHERE id = ?', [topicId]);

    res.json({
      success: true,
      message: 'Tema eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando tema:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar el tema'
    });
  }
});

// ========== RUTAS PARA SUBTEMAS ==========

// POST /api/topics/subtopics - Crear un nuevo subtema
router.post('/subtopics', async (req, res) => {
  try {
    const { error, value } = createSubtopicSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Verificar que el tema existe
    const topic = await database.get(
      'SELECT * FROM topics WHERE id = ?',
      [value.topic_id]
    );

    if (!topic) {
      return res.status(404).json({
        success: false,
        error: 'Tema no encontrado'
      });
    }

    const result = await database.run(
      'INSERT INTO subtopics (topic_id, title, description, order_index) VALUES (?, ?, ?, ?)',
      [value.topic_id, value.title, value.description || '', value.order_index || 0]
    );

    const newSubtopic = await database.get(
      'SELECT * FROM subtopics WHERE id = ?',
      [result.lastID]
    );

    res.status(201).json({
      success: true,
      data: newSubtopic,
      message: 'Subtema creado exitosamente'
    });
  } catch (error) {
    console.error('Error creando subtema:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear el subtema'
    });
  }
});

// PUT /api/topics/subtopics/:id - Actualizar un subtema
router.put('/subtopics/:id', async (req, res) => {
  try {
    const subtopicId = parseInt(req.params.id);
    
    if (isNaN(subtopicId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de subtema inválido'
      });
    }

    const { error, value } = updateSubtopicSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Verificar que el subtema existe
    const existingSubtopic = await database.get(
      'SELECT * FROM subtopics WHERE id = ?',
      [subtopicId]
    );

    if (!existingSubtopic) {
      return res.status(404).json({
        success: false,
        error: 'Subtema no encontrado'
      });
    }

    // Construir la consulta de actualización dinámicamente
    const updates: string[] = [];
    const values: any[] = [];

    if (value.title !== undefined) {
      updates.push('title = ?');
      values.push(value.title);
    }
    if (value.description !== undefined) {
      updates.push('description = ?');
      values.push(value.description);
    }
    if (value.order_index !== undefined) {
      updates.push('order_index = ?');
      values.push(value.order_index);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No hay datos para actualizar'
      });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(subtopicId);

    await database.run(
      `UPDATE subtopics SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const updatedSubtopic = await database.get(
      'SELECT * FROM subtopics WHERE id = ?',
      [subtopicId]
    );

    res.json({
      success: true,
      data: updatedSubtopic,
      message: 'Subtema actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error actualizando subtema:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar el subtema'
    });
  }
});

// DELETE /api/topics/subtopics/:id - Eliminar un subtema
router.delete('/subtopics/:id', async (req, res) => {
  try {
    const subtopicId = parseInt(req.params.id);
    
    if (isNaN(subtopicId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de subtema inválido'
      });
    }

    // Verificar que el subtema existe
    const existingSubtopic = await database.get(
      'SELECT * FROM subtopics WHERE id = ?',
      [subtopicId]
    );

    if (!existingSubtopic) {
      return res.status(404).json({
        success: false,
        error: 'Subtema no encontrado'
      });
    }

    // Eliminar el subtema (esto eliminará en cascada todo el contenido)
    await database.run('DELETE FROM subtopics WHERE id = ?', [subtopicId]);

    res.json({
      success: true,
      message: 'Subtema eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando subtema:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar el subtema'
    });
  }
});

export default router;
