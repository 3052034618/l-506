import * as cron from 'node-cron';
import { logger } from '../utils/logger';
import { redisClient } from '../config/redis';

class JobScheduler {
  private static instance: JobScheduler;
  private jobs: Map<string, cron.ScheduledTask> = new Map();
  private isRunning: boolean = false;

  private constructor() {}

  public static getInstance(): JobScheduler {
    if (!JobScheduler.instance) {
      JobScheduler.instance = new JobScheduler();
    }
    return JobScheduler.instance;
  }

  public registerJob(name: string, cronExpression: string, task: () => Promise<void>, timezone: string = 'Asia/Shanghai'): void {
    if (this.jobs.has(name)) {
      logger.warn(`Job ${name} already exists, skipping registration`);
      return;
    }

    const job = cron.schedule(cronExpression, async () => {
      const lockKey = `cron:lock:${name}`;
      const lockValue = Date.now().toString();

      try {
        const acquired = await redisClient.set(lockKey, lockValue, 300);
        if (acquired !== 'OK') {
          logger.debug(`Job ${name} is already running, skipping`);
          return;
        }

        logger.info(`⏰ Running cron job: ${name}`);
        const startTime = Date.now();
        
        await task();
        
        const duration = Date.now() - startTime;
        logger.info(`✅ Cron job completed: ${name} (${duration}ms)`);
      } catch (error) {
        logger.error(`❌ Cron job failed: ${name}`, error as Error);
      } finally {
        await redisClient.del(lockKey);
      }
    }, {
      scheduled: false,
      timezone,
    });

    this.jobs.set(name, job);
    logger.info(`📋 Cron job registered: ${name} (${cronExpression})`);
  }

  public unregisterJob(name: string): void {
    const job = this.jobs.get(name);
    if (job) {
      job.stop();
      this.jobs.delete(name);
      logger.info(`Cron job unregistered: ${name}`);
    }
  }

  public startJob(name: string): void {
    const job = this.jobs.get(name);
    if (job) {
      job.start();
      logger.info(`Cron job started: ${name}`);
    }
  }

  public stopJob(name: string): void {
    const job = this.jobs.get(name);
    if (job) {
      job.stop();
      logger.info(`Cron job stopped: ${name}`);
    }
  }

  public startAll(): void {
    if (this.isRunning) {
      logger.warn('Job scheduler is already running');
      return;
    }

    this.jobs.forEach((job, name) => {
      job.start();
      logger.info(`Cron job started: ${name}`);
    });

    this.isRunning = true;
    logger.info(`🚀 Job scheduler started with ${this.jobs.size} jobs`);
  }

  public stopAll(): void {
    this.jobs.forEach((job, name) => {
      job.stop();
      logger.info(`Cron job stopped: ${name}`);
    });

    this.isRunning = false;
    logger.info('⏹️  Job scheduler stopped');
  }

  public getJobs(): string[] {
    return Array.from(this.jobs.keys());
  }

  public getJobStatus(name: string): { exists: boolean; running: boolean } {
    const job = this.jobs.get(name);
    return {
      exists: !!job,
      running: job ? job.getStatus() === 'running' : false,
    };
  }

  public destroy(): void {
    this.stopAll();
    this.jobs.clear();
    logger.info('Job scheduler destroyed');
  }
}

export const jobScheduler = JobScheduler.getInstance();

export const registerDefaultJobs = (): void => {
  jobScheduler.registerJob('cleanup-expired-tokens', '0 0 * * *', async () => {
    logger.info('Cleaning up expired tokens...');
    await redisClient.getClient().eval(`
      local cursor = "0"
      local count = 0
      repeat
        local result = redis.call("SCAN", cursor, "MATCH", "refresh:*", "COUNT", 1000)
        cursor = result[1]
        local keys = result[2]
        for i, key in ipairs(keys) do
          local ttl = redis.call("TTL", key)
          if ttl == -2 or ttl == -1 then
            redis.call("DEL", key)
            count = count + 1
          end
        end
      until cursor == "0"
      return count
    `);
  });

  jobScheduler.registerJob('database-backup', '0 2 * * *', async () => {
    logger.info('Starting database backup...');
  });

  jobScheduler.registerJob('delete-old-logs', '0 3 * * 0', async () => {
    logger.info('Deleting old log files...');
  });
};

export default JobScheduler;
