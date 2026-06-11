import 'reflect-metadata';
import 'dotenv/config';
import express, { Request, Response, Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import * as path from 'path';
import * as fs from 'fs';
import { config } from './config';
import { initializeDatabase } from './config/database';
import { redisClient } from './config/redis';
import { initSocketIO } from './sockets';
import { errorMiddleware, notFoundMiddleware } from './middleware/error.middleware';
import { successResponse } from './utils/response';
import { logger } from './utils/logger';
import { registerDefaultJobs, jobScheduler } from './jobs';
import authRoutes from './routes/auth.routes';
import auditPlanRoutes from './routes/auditPlan.routes';
import auditProjectRoutes from './routes/auditProject.routes';
import auditorAssignmentRoutes from './routes/auditorAssignment.routes';

const app: Application = express();

app.use(helmet({
  crossOriginEmbedderPolicy: !config.isDevelopment,
  contentSecurityPolicy: !config.isDevelopment,
}));

app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Disposition'],
  maxAge: 86400,
}));

app.use(express.json({
  limit: '10mb',
  verify: (req: Request, res: Response, buf: Buffer) => {
    try {
      JSON.parse(buf.toString());
    } catch (e) {
      res.status(400).json({
        success: false,
        message: 'Invalid JSON payload',
        error: { code: 'INVALID_JSON' },
        timestamp: Date.now(),
      });
      throw new Error('Invalid JSON');
    }
  },
}));

app.use(express.urlencoded({
  extended: true,
  limit: '10mb',
  parameterLimit: 100000,
}));

if (config.isDevelopment) {
  app.use(morgan('dev', {
    stream: {
      write: (message: string) => logger.info(message.trim()),
    },
  }));
} else {
  const logDir = path.join(process.cwd(), 'logs');
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
  const accessLogStream = fs.createWriteStream(path.join(logDir, 'access.log'), { flags: 'a' });
  app.use(morgan('combined', { stream: accessLogStream }));
}

const uploadDir = path.resolve(config.upload.dir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  logger.info(`Uploads directory created at ${uploadDir}`);
}
app.use('/uploads', express.static(uploadDir));

app.get('/health', (req: Request, res: Response) => {
  successResponse(res, {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.env,
    version: process.env.npm_package_version || '1.0.0',
  });
});

app.get('/', (req: Request, res: Response) => {
  successResponse(res, {
    message: 'Welcome to the API',
    version: '1.0.0',
    documentation: '/api-docs',
    health: '/health',
  });
});

app.use(`${config.apiPrefix}/auth`, authRoutes);
app.use(`${config.apiPrefix}/audit-plans`, auditPlanRoutes);
app.use(`${config.apiPrefix}/audit-projects`, auditProjectRoutes);
app.use(`${config.apiPrefix}/auditor-assignments`, auditorAssignmentRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

const gracefulShutdown = async (signal: string) => {
  logger.info(`Received ${signal}, starting graceful shutdown...`);

  try {
    await jobScheduler.stopAll();
    logger.info('All cron jobs stopped');

    await redisClient.disconnect();
    logger.info('Redis connection closed');

    const { AppDataSource } = await import('./config/database');
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      logger.info('Database connection closed');
    }

    if (global.socketIOServer) {
      await global.socketIOServer.stop();
      logger.info('Socket.IO server stopped');
    }

    process.exit(0);
  } catch (error) {
    logger.error('Error during graceful shutdown', error as Error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  logger.error('Unhandled Rejection at:', reason);
});

const startServer = async () => {
  try {
    logger.info('🚀 Starting server...');
    logger.info(`Environment: ${config.env}`);

    await initializeDatabase();

    await new Promise((resolve) => {
      const checkRedis = setInterval(() => {
        if (redisClient.getClient().status === 'ready') {
          clearInterval(checkRedis);
          resolve(true);
        }
      }, 100);
    });

    registerDefaultJobs();
    jobScheduler.startAll();

    const socketIOServer = initSocketIO(app);
    global.socketIOServer = socketIOServer;

    const httpServer = socketIOServer.getHttpServer();
    
    httpServer.listen(config.port, () => {
      logger.info(`🚀 Server is running on port ${config.port}`);
      logger.info(`📡 API Base URL: http://localhost:${config.port}${config.apiPrefix}`);
      logger.info(`💊 Health Check: http://localhost:${config.port}/health`);
      logger.info(`🔌 Socket.IO: ws://localhost:${config.port}`);
    });

  } catch (error) {
    logger.error('❌ Failed to start server', error as Error);
    process.exit(1);
  }
};

declare global {
  var socketIOServer: any;
}

startServer();

export default app;
