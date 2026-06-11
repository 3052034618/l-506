import { Server, Socket } from 'socket.io';
import { createServer, Server as HttpServer } from 'http';
import { config } from '../config';
import { socketAuthMiddleware } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';
import { SocketAuth } from '../types';

interface AuthenticatedSocket extends Socket {
  user: SocketAuth;
}

class SocketIOServer {
  private static instance: SocketIOServer;
  private io: Server;
  private httpServer: HttpServer;

  private constructor(app: any) {
    this.httpServer = createServer(app);
    this.io = new Server(this.httpServer, {
      cors: {
        origin: config.socket.corsOrigin,
        methods: ['GET', 'POST'],
        credentials: true,
      },
      pingInterval: 10000,
      pingTimeout: 5000,
      cookie: {
        name: 'io',
        httpOnly: true,
        sameSite: 'lax',
      },
    });

    this.setupMiddleware();
    this.setupEventHandlers();
  }

  public static getInstance(app?: any): SocketIOServer {
    if (!SocketIOServer.instance) {
      if (!app) {
        throw new Error('App instance required for first initialization');
      }
      SocketIOServer.instance = new SocketIOServer(app);
    }
    return SocketIOServer.instance;
  }

  private setupMiddleware(): void {
    this.io.use(socketAuthMiddleware);
  }

  private setupEventHandlers(): void {
    this.io.on('connection', (socket: AuthenticatedSocket) => {
      const userId = socket.user?.userId;
      logger.info('Socket connected', { socketId: socket.id, userId });

      socket.join(`user:${userId}`);

      socket.on('ping', (data) => {
        socket.emit('pong', {
          timestamp: Date.now(),
          data,
        });
      });

      socket.on('message', (data) => {
        logger.info('Socket message received', { userId, data });
        socket.emit('message:ack', {
          received: true,
          timestamp: Date.now(),
        });
      });

      socket.on('join:room', (roomId: string) => {
        socket.join(roomId);
        logger.info('User joined room', { userId, roomId });
      });

      socket.on('leave:room', (roomId: string) => {
        socket.leave(roomId);
        logger.info('User left room', { userId, roomId });
      });

      socket.on('room:message', ({ roomId, message }) => {
        socket.to(roomId).emit('room:message', {
          userId,
          message,
          timestamp: Date.now(),
        });
      });

      socket.on('disconnect', (reason) => {
        logger.info('Socket disconnected', { socketId: socket.id, userId, reason });
      });

      socket.on('error', (error) => {
        logger.error('Socket error', error, { socketId: socket.id, userId });
      });
    });
  }

  public getIO(): Server {
    return this.io;
  }

  public getHttpServer(): HttpServer {
    return this.httpServer;
  }

  public emitToUser(userId: number, event: string, data: any): void {
    this.io.to(`user:${userId}`).emit(event, data);
  }

  public emitToRoom(roomId: string, event: string, data: any): void {
    this.io.to(roomId).emit(event, data);
  }

  public broadcast(event: string, data: any): void {
    this.io.emit(event, data);
  }

  public getConnectedUsers(): string[] {
    const users: Set<string> = new Set();
    this.io.sockets.sockets.forEach((socket: any) => {
      if (socket.user?.userId) {
        users.add(socket.user.userId.toString());
      }
    });
    return Array.from(users);
  }

  public disconnectUser(userId: number): void {
    this.io.in(`user:${userId}`).disconnectSockets(true);
  }

  public async start(port?: number): Promise<void> {
    return new Promise((resolve) => {
      const listenPort = port || config.port;
      this.httpServer.listen(listenPort, () => {
        logger.info(`🚀 Socket.IO server running on port ${listenPort}`);
        resolve();
      });
    });
  }

  public async stop(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.httpServer.close((err) => {
        if (err) reject(err);
        this.io.close();
        resolve();
      });
    });
  }
}

export let socketIOServer: SocketIOServer;

export const initSocketIO = (app: any): SocketIOServer => {
  socketIOServer = SocketIOServer.getInstance(app);
  return socketIOServer;
};

export const getSocketIO = (): Server => {
  if (!socketIOServer) {
    throw new Error('Socket.IO not initialized');
  }
  return socketIOServer.getIO();
};

export default SocketIOServer;
