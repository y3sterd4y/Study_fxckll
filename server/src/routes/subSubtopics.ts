import express from 'express';
import database from '../database/database';
import Joi from 'joi';

const router = express.Router();

// Esquemas de validación
const createSubSubtopicSchema = Joi.object({
  subtopic_id: Joi.number().integer().positive().required(),
  title: Joi.string().min(1).max(200).required(),
  description: Joi.string().max(500).optional(),
  order_index: Joi.number().integer().min(0).optional()
});

const updateSubSubtopicSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional(),
  description: Joi.string().max(500).optional(),
  order_index: Joi.number().integer().min(0).optional()
});

// POST /api/sub-subtopics - Crear un nuevo sub-subtema
router.post('/', async (req, res) => {
  try {
    const { error, value } = createSubSubtopicSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Verificar que el subtema existe
    const subtopic = await database.get(
      'SELECT * FROM subtopics WHERE id = ?',
      [value.subtopic_id]
    );

    if (!subtopic) {
      return res.status(404).json({
        success: false,
        error: 'Subtema no encontrado'
      });
    }

    const result = await database.run(
      'INSERT INTO sub_subtopics (subtopic_id, title, description, order_index) VALUES (?, ?, ?, ?)',
      [value.subtopic_id, value.title, value.description || '', value.order_index || 0]
    );

    const newSubSubtopic = await database.get(
      'SELECT * FROM sub_subtopics WHERE id = ?',
      [result.lastID]
    );

    res.status(201).json({
      success: true,
      data: newSubSubtopic,
      message: 'Sub-subtema creado exitosamente'
    });
  } catch (error) {
    console.error('Error creando sub-subtema:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear el sub-subtema'
    });
  }
});

// PUT /api/sub-subtopics/:id - Actualizar un sub-subtema
router.put('/:id', async (req, res) => {
  try {
    const subSubtopicId = parseInt(req.params.id);
    
    if (isNaN(subSubtopicId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de sub-subtema inválido'
      });
    }

    const { error, value } = updateSubSubtopicSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Verificar que el sub-subtema existe
    const existingSubSubtopic = await database.get(
      'SELECT * FROM sub_subtopics WHERE id = ?',
      [subSubtopicId]
    );

    if (!existingSubSubtopic) {
      return res.status(404).json({
        success: false,
        error: 'Sub-subtema no encontrado'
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
    values.push(subSubtopicId);

    await database.run(
      `UPDATE sub_subtopics SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const updatedSubSubtopic = await database.get(
      'SELECT * FROM sub_subtopics WHERE id = ?',
      [subSubtopicId]
    );

    res.json({
      success: true,
      data: updatedSubSubtopic,
      message: 'Sub-subtema actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error actualizando sub-subtema:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar el sub-subtema'
    });
  }
});

// DELETE /api/sub-subtopics/:id - Eliminar un sub-subtema
router.delete('/:id', async (req, res) => {
  try {
    const subSubtopicId = parseInt(req.params.id);
    
    if (isNaN(subSubtopicId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de sub-subtema inválido'
      });
    }

    // Verificar que el sub-subtema existe
    const existingSubSubtopic = await database.get(
      'SELECT * FROM sub_subtopics WHERE id = ?',
      [subSubtopicId]
    );

    if (!existingSubSubtopic) {
      return res.status(404).json({
        success: false,
        error: 'Sub-subtema no encontrado'
      });
    }

    // Eliminar el sub-subtema (esto eliminará en cascada todo el contenido)
    await database.run('DELETE FROM sub_subtopics WHERE id = ?', [subSubtopicId]);

    res.json({
      success: true,
      message: 'Sub-subtema eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando sub-subtema:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar el sub-subtema'
    });
  }
});

export default router;

