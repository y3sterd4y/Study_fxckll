import express from 'express';
import database from '../database/database';
import Joi from 'joi';

const router = express.Router();

// Esquemas de validación
const saveContentSchema = Joi.object({
  sub_subtopic_id: Joi.number().integer().positive().required(),
  content: Joi.string().required()
});

const getContentSchema = Joi.object({
  sub_subtopic_id: Joi.number().integer().positive().required()
});

// GET /api/content/:subSubtopicId - Obtener contenido de un sub-subtema
router.get('/:subSubtopicId', async (req, res) => {
  try {
    const subSubtopicId = parseInt(req.params.subSubtopicId);
    
    if (isNaN(subSubtopicId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de sub-subtema inválido'
      });
    }

    // Verificar que el sub-subtema existe
    const subSubtopic = await database.get(
      'SELECT * FROM sub_subtopics WHERE id = ?',
      [subSubtopicId]
    );

    if (!subSubtopic) {
      return res.status(404).json({
        success: false,
        error: 'Sub-subtema no encontrado'
      });
    }

    // Obtener contenido permanente
    const permanentContent = await database.getContent(subSubtopicId);
    
    // Obtener contenido temporal si existe
    const temporaryContent = await database.getTemporaryContent(subSubtopicId);

    res.json({
      success: true,
      data: {
        sub_subtopic: subSubtopic,
        permanent_content: permanentContent,
        temporary_content: temporaryContent,
        has_content: !!(permanentContent || temporaryContent)
      }
    });
  } catch (error) {
    console.error('Error obteniendo contenido:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener el contenido'
    });
  }
});

// POST /api/content/temporary - Guardar contenido temporal
router.post('/temporary', async (req, res) => {
  try {
    const { error, value } = saveContentSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Verificar que el sub-subtema existe
    const subSubtopic = await database.get(
      'SELECT * FROM sub_subtopics WHERE id = ?',
      [value.sub_subtopic_id]
    );

    if (!subSubtopic) {
      return res.status(404).json({
        success: false,
        error: 'Sub-subtema no encontrado'
      });
    }

    // Guardar contenido temporal
    await database.saveTemporaryContent(value.sub_subtopic_id, value.content);

    // Obtener el contenido temporal guardado
    const savedContent = await database.getTemporaryContent(value.sub_subtopic_id);

    res.json({
      success: true,
      data: savedContent,
      message: 'Contenido temporal guardado exitosamente'
    });
  } catch (error) {
    console.error('Error guardando contenido temporal:', error);
    res.status(500).json({
      success: false,
      error: 'Error al guardar el contenido temporal'
    });
  }
});

// POST /api/content/permanent - Guardar contenido permanente
router.post('/permanent', async (req, res) => {
  try {
    const { error, value } = saveContentSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: error.details[0].message
      });
    }

    // Verificar que el sub-subtema existe
    const subSubtopic = await database.get(
      'SELECT * FROM sub_subtopics WHERE id = ?',
      [value.sub_subtopic_id]
    );

    if (!subSubtopic) {
      return res.status(404).json({
        success: false,
        error: 'Sub-subtema no encontrado'
      });
    }

    // Guardar contenido permanente
    await database.savePermanentContent(value.sub_subtopic_id, value.content);

    // Obtener el contenido permanente guardado
    const savedContent = await database.getContent(value.sub_subtopic_id);

    res.json({
      success: true,
      data: savedContent,
      message: 'Contenido permanente guardado exitosamente'
    });
  } catch (error) {
    console.error('Error guardando contenido permanente:', error);
    res.status(500).json({
      success: false,
      error: 'Error al guardar el contenido permanente'
    });
  }
});

// DELETE /api/content/temporary/:subSubtopicId - Eliminar contenido temporal
router.delete('/temporary/:subSubtopicId', async (req, res) => {
  try {
    const subSubtopicId = parseInt(req.params.subSubtopicId);
    
    if (isNaN(subSubtopicId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de sub-subtema inválido'
      });
    }

    // Verificar que el sub-subtema existe
    const subSubtopic = await database.get(
      'SELECT * FROM sub_subtopics WHERE id = ?',
      [subSubtopicId]
    );

    if (!subSubtopic) {
      return res.status(404).json({
        success: false,
        error: 'Sub-subtema no encontrado'
      });
    }

    // Eliminar contenido temporal
    await database.run(
      'DELETE FROM content WHERE sub_subtopic_id = ? AND is_temporary = 1',
      [subSubtopicId]
    );

    res.json({
      success: true,
      message: 'Contenido temporal eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando contenido temporal:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar el contenido temporal'
    });
  }
});

// GET /api/content/temporary/:subSubtopicId - Obtener solo contenido temporal
router.get('/temporary/:subSubtopicId', async (req, res) => {
  try {
    const subSubtopicId = parseInt(req.params.subSubtopicId);
    
    if (isNaN(subSubtopicId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de sub-subtema inválido'
      });
    }

    // Verificar que el sub-subtema existe
    const subSubtopic = await database.get(
      'SELECT * FROM sub_subtopics WHERE id = ?',
      [subSubtopicId]
    );

    if (!subSubtopic) {
      return res.status(404).json({
        success: false,
        error: 'Sub-subtema no encontrado'
      });
    }

    // Obtener contenido temporal
    const temporaryContent = await database.getTemporaryContent(subSubtopicId);

    res.json({
      success: true,
      data: {
        sub_subtopic: subSubtopic,
        temporary_content: temporaryContent,
        has_temporary_content: !!temporaryContent
      }
    });
  } catch (error) {
    console.error('Error obteniendo contenido temporal:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener el contenido temporal'
    });
  }
});

export default router;
