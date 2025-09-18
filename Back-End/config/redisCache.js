// config/redisCache.js
import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const redisCache = new Redis({
  host: process.env.REDIS_CACHE_HOST || 'localhost',
  port: process.env.REDIS_CACHE_PORT || 6379,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

export default redisCache;