import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import database from './database/database';

// Importar rutas
import subjectsRoutes from './routes/subjects';
import topicsRoutes from './routes/topics';
import subSubtopicsRoutes from './routes/subSubtopics';
import contentRoutes from './routes/content';
import aiRoutes from './routes/ai';
import importRoutes from './routes/import';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    // Inicializar la base de datos antes de iniciar el servidor
    await database.initialize();

    // Middleware de seguridad
    app.use(helmet());
    // app.use(cors({ origin: true, credentials: true }));
    app.use(cors({
      origin: process.env.CLIENT_URL || 'https://5173-firebase-studyfxckll-1757128402422.cluster-lr6dwlc2lzbcctqhqorax5zmro.cloudworkstations.dev',
      credentials: true
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutos
      max: 100, // máximo 100 requests por ventana
      message: 'Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde.'
    });
    app.use('/api/', limiter);

    // Middleware para parsing
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true }));

    // Servir archivos estáticos
    app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

    // Rutas de la API
    app.use('/api/subjects', subjectsRoutes);
    app.use('/api/topics', topicsRoutes);
    app.use('/api/sub-subtopics', subSubtopicsRoutes);
    app.use('/api/content', contentRoutes);
    app.use('/api/ai', aiRoutes);
    app.use('/api/import', importRoutes);

    // Ruta de salud
    app.get('/api/health', (req, res) => {
      res.json({ 
        status: 'OK', 
        message: 'StudyAI Platform API funcionando correctamente',
        timestamp: new Date().toISOString()
      });
    });

    // Middleware de manejo de errores
    app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
      console.error('Error:', err);
      res.status(500).json({
        error: 'Error interno del servidor',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Algo salió mal'
      });
    });

    // Manejo de rutas no encontradas
    app.use('*', (req, res) => {
      res.status(404).json({
        error: 'Ruta no encontrada',
        message: `La ruta ${req.originalUrl} no existe`
      });
    });

    app.listen(PORT, () => {
      console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
      console.log(`📚 StudyAI Platform API lista para usar`);
    });

  } catch (error) {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
  }
}

startServer();

export default app;
