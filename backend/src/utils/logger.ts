import * as fs from 'fs';
import * as path from 'path';
import { config } from '../config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, any>;
  error?: Error;
}

class Logger {
  private logDir: string;
  private enableConsole: boolean;
  private enableFile: boolean;
  private minLevel: LogLevel;

  private logLevels: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
    fatal: 4,
  };

  constructor() {
    this.logDir = path.join(process.cwd(), 'logs');
    this.enableConsole = !config.isProduction;
    this.enableFile = true;
    this.minLevel = config.isDevelopment ? 'debug' : 'info';

    this.ensureLogDir();
  }

  private ensureLogDir(): void {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  private shouldLog(level: LogLevel): boolean {
    return this.logLevels[level] >= this.logLevels[this.minLevel];
  }

  private formatMessage(entry: LogEntry): string {
    const baseMessage = `[${entry.timestamp}] [${entry.level.toUpperCase()}] ${entry.message}`;
    
    let contextString = '';
    if (entry.context && Object.keys(entry.context).length > 0) {
      contextString = ` ${JSON.stringify(entry.context)}`;
    }

    let errorString = '';
    if (entry.error) {
      errorString = `\n${entry.error.stack}`;
    }

    return baseMessage + contextString + errorString;
  }

  private writeToConsole(entry: LogEntry): void {
    if (!this.enableConsole) return;

    const message = this.formatMessage(entry);
    
    switch (entry.level) {
      case 'debug':
        console.log('\x1b[36m%s\x1b[0m', message);
        break;
      case 'info':
        console.log('\x1b[32m%s\x1b[0m', message);
        break;
      case 'warn':
        console.log('\x1b[33m%s\x1b[0m', message);
        break;
      case 'error':
      case 'fatal':
        console.log('\x1b[31m%s\x1b[0m', message);
        break;
    }
  }

  private writeToFile(entry: LogEntry): void {
    if (!this.enableFile) return;

    const today = new Date().toISOString().split('T')[0];
    const logFile = path.join(this.logDir, `${today}.log`);
    const message = this.formatMessage(entry) + '\n';

    fs.appendFileSync(logFile, message, { encoding: 'utf8' });
  }

  private log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): void {
    if (!this.shouldLog(level)) return;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      error,
    };

    this.writeToConsole(entry);
    this.writeToFile(entry);
  }

  public debug(message: string, context?: Record<string, any>): void {
    this.log('debug', message, context);
  }

  public info(message: string, context?: Record<string, any>): void {
    this.log('info', message, context);
  }

  public warn(message: string, context?: Record<string, any>): void {
    this.log('warn', message, context);
  }

  public error(message: string, error?: Error, context?: Record<string, any>): void {
    this.log('error', message, context, error);
  }

  public fatal(message: string, error?: Error, context?: Record<string, any>): void {
    this.log('fatal', message, context, error);
    process.exit(1);
  }

  public startTimer(label: string): () => void {
    const startTime = Date.now();
    this.debug(`Timer started: ${label}`);
    
    return () => {
      const duration = Date.now() - startTime;
      this.debug(`Timer ended: ${label} (${duration}ms)`);
    };
  }
}

export const logger = new Logger();

export default logger;
