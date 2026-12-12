import { Queue, Worker, Job } from 'bullmq';

const connection = {
  host: process.env.REDIS_HOST || 'redis',
  port: Number(process.env.REDIS_PORT) || 6379,
  maxRetriesPerRequest: null,
};

export const syncQueue = new Queue('reso-sync', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: 50,
    removeOnFail: false,
  },
});

export function startSyncWorker(): Worker {
  const worker = new Worker(
    'reso-sync',
    async (job: Job) => {
      const endpoint = process.env.RESO_API_BASE_URL;

      if (!endpoint) {
        throw new Error('RESO_API_BASE_URL is not configured.');
      }

      console.log(
        `[RESO] Job ${job.id}: attempt ${job.attemptsMade + 1}/${job.opts.attempts}`
      );

      const response = await fetch(endpoint, {
        signal: AbortSignal.timeout(15000),
      });

      if (!response.ok) {
        throw new Error(
          `RESO endpoint returned HTTP ${response.status}.`
        );
      }

      console.log(
        `[RESO] Job ${job.id} completed. HTTP ${response.status}.`
      );

      return {
        status: 'success',
        httpStatus: response.status,
      };
    },
    {
      connection,
      concurrency: 1,
    }
  );

  worker.on('completed', (job) => {
    console.log(`[RESO] Job ${job.id} completed successfully.`);
  });

  worker.on('failed', (job, error) => {
    if (job) {
      console.error(
        `[RESO] Job ${job.id} failed on attempt ${job.attemptsMade}:`,
        error.message
      );

      if (job.attemptsMade >= (job.opts.attempts || 1)) {
        console.error(
          `[RESO] Job ${job.id} exhausted its retry attempts and remains in the failed queue.`
        );
      }
    }
  });

  worker.on('error', (error) => {
    console.error('[RESO] Worker error:', error);
  });

  console.log('RESO synchronization worker started.');

  return worker;
}