// queues/clickQueue.js
import { Queue } from 'bullmq';
import redisQueue from '../config/redisQueue.js';

const clickQueue = new Queue('click-events', {
  connection: redisQueue,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000
    },
    removeOnComplete: true,
    removeOnFail: 1000 // Keep only the last 1000 failed jobs
  }
});

export default clickQueue;