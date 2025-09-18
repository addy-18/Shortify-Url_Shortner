// config/redisQueue.js
import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const redisQueue = new Redis({
  host: process.env.REDIS_QUEUE_HOST || 'localhost',
  port: process.env.REDIS_QUEUE_PORT || 6380,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

export default redisQueue;