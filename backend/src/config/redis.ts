import Redis from 'ioredis';
import { config } from './index';

class RedisClient {
  private static instance: RedisClient;
  private client: Redis;

  private constructor() {
    this.client = new Redis({
      host: config.redis.host,
      port: config.redis.port,
      password: config.redis.password,
      db: config.redis.db,
      retryDelayOnFailover: 100,
      enableReadyCheck: true,
      maxRetriesPerRequest: 3,
    });

    this.client.on('connect', () => {
      console.log('✅ Redis connection established');
    });

    this.client.on('error', (error) => {
      console.error('❌ Redis connection error:', error);
    });

    this.client.on('ready', () => {
      console.log('✅ Redis client ready');
    });
  }

  public static getInstance(): RedisClient {
    if (!RedisClient.instance) {
      RedisClient.instance = new RedisClient();
    }
    return RedisClient.instance;
  }

  public getClient(): Redis {
    return this.client;
  }

  public async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  public async set(key: string, value: string, ttl?: number): Promise<'OK'> {
    if (ttl) {
      return this.client.set(key, value, 'EX', ttl);
    }
    return this.client.set(key, value);
  }

  public async del(key: string): Promise<number> {
    return this.client.del(key);
  }

  public async exists(key: string): Promise<number> {
    return this.client.exists(key);
  }

  public async expire(key: string, ttl: number): Promise<number> {
    return this.client.expire(key, ttl);
  }

  public async hgetall(key: string): Promise<Record<string, string>> {
    return this.client.hgetall(key);
  }

  public async hset(key: string, field: string, value: string): Promise<number> {
    return this.client.hset(key, field, value);
  }

  public async hget(key: string, field: string): Promise<string | null> {
    return this.client.hget(key, field);
  }

  public async lpush(key: string, value: string): Promise<number> {
    return this.client.lpush(key, value);
  }

  public async rpop(key: string): Promise<string | null> {
    return this.client.rpop(key);
  }

  public async publish(channel: string, message: string): Promise<number> {
    return this.client.publish(channel, message);
  }

  public async disconnect(): Promise<void> {
    await this.client.quit();
  }
}

export const redisClient = RedisClient.getInstance();
export const redis = redisClient.getClient();

export default RedisClient;
