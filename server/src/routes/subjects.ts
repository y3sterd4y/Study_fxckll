import express from 'express';
import database from '../database/database';
import Joi from 'joi';

const router = express.Router();

// Esquemas de validación
const createSubjectSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(500).optional(),
  color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).optional()
});

const updateSubjectSchema = Joi.object({
  name: Joi.string().min(1).max(100).optional(),
  description: Joi.string().max(500).optional(),
  color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).optional()
});

// GET /api/subjects - Obtener todas las materias
router.get('/', async (req, res) => {
  try {
    const subjects = await database.getSubjects();
    res.json({
      success: true,
      data: subjects
    });
  } catch (error) {
    console.error('Error obteniendo materias:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener las materias'
    });
  }
});

// GET /api/subjects/:id - Obtener una materia específica con sus temas
router.get('/:id', async (req, res) => {
  try {
    const subjectId = parseInt(req.params.id);
    
    if (isNaN(subjectId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de materia inválido'
      });
    }

    const subject = await database.getSubjectWithTopics(subjectId);
    
    if (!subject) {
      return res.status(404).json({
        success: false,
        error: 'Materia no encontrada'
      });
    }

    res.json({
      success: true,
      data: subject
    });
  } catch (error) {
    console.error('Error obteniendo materia:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener la materia'
    });
  }
});

// POST /api/subjects - Crear una nueva materia
router.post('/', async (req, res) => {
  try {
    const { error, value } = createSubjectSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    const result = await database.run(
      'INSERT INTO subjects (name, description, color) VALUES (?, ?, ?)',
      [value.name, value.description || '', value.color || '#3B82F6']
    );

    const newSubject = await database.get(
      'SELECT * FROM subjects WHERE id = ?',
      [result.lastID]
    );

    res.status(201).json({
      success: true,
      data: newSubject,
      message: 'Materia creada exitosamente'
    });
  } catch (error) {
    console.error('Error creando materia:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear la materia'
    });
  }
});

// PUT /api/subjects/:id - Actualizar una materia
router.put('/:id', async (req, res) => {
  try {
    const subjectId = parseInt(req.params.id);
    
    if (isNaN(subjectId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de materia inválido'
      });
    }

    const { error, value } = updateSubjectSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Verificar que la materia existe
    const existingSubject = await database.get(
      'SELECT * FROM subjects WHERE id = ?',
      [subjectId]
    );

    if (!existingSubject) {
      return res.status(404).json({
        success: false,
        error: 'Materia no encontrada'
      });
    }

    // Construir la consulta de actualización dinámicamente
    const updates: string[] = [];
    const values: any[] = [];

    if (value.name !== undefined) {
      updates.push('name = ?');
      values.push(value.name);
    }
    if (value.description !== undefined) {
      updates.push('description = ?');
      values.push(value.description);
    }
    if (value.color !== undefined) {
      updates.push('color = ?');
      values.push(value.color);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No hay datos para actualizar'
      });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(subjectId);

    await database.run(
      `UPDATE subjects SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const updatedSubject = await database.get(
      'SELECT * FROM subjects WHERE id = ?',
      [subjectId]
    );

    res.json({
      success: true,
      data: updatedSubject,
      message: 'Materia actualizada exitosamente'
    });
  } catch (error) {
    console.error('Error actualizando materia:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar la materia'
    });
  }
});

// DELETE /api/subjects/:id - Eliminar una materia
router.delete('/:id', async (req, res) => {
  try {
    const subjectId = parseInt(req.params.id);
    
    if (isNaN(subjectId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de materia inválido'
      });
    }

    // Verificar que la materia existe
    const existingSubject = await database.get(
      'SELECT * FROM subjects WHERE id = ?',
      [subjectId]
    );

    if (!existingSubject) {
      return res.status(404).json({
        success: false,
        error: 'Materia no encontrada'
      });
    }

    // Eliminar la materia (esto eliminará en cascada todos los temas y subtemas)
    await database.run('DELETE FROM subjects WHERE id = ?', [subjectId]);

    res.json({
      success: true,
      message: 'Materia eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando materia:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar la materia'
    });
  }
});

export default router;
