import Redis from 'ioredis';
import logger from '../utils/logger.js';

let redisClient;

const connectRedis = () => {
  try {
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      password: process.env.REDIS_PASSWORD || 'redis123',
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    };

    redisClient = new Redis(redisConfig);

    redisClient.on('connect', () => {
      logger.info('Redis connected successfully');
    });

    redisClient.on('error', (err) => {
      logger.error(`Redis error: ${err.message}`);
    });

    redisClient.on('close', () => {
      logger.warn('Redis connection closed');
    });

    // Handle application termination
    process.on('SIGINT', async () => {
      await redisClient.quit();
      logger.info('Redis connection closed through app termination');
    });

    return redisClient;
  } catch (error) {
    logger.error(`Redis connection failed: ${error.message}`);
    throw error;
  }
};

const getRedisClient = () => {
  if (!redisClient) {
    return connectRedis();
  }
  return redisClient;
};

// Cache utilities
export const cacheGet = async (key) => {
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    logger.error(`Cache get error: ${error.message}`);
    return null;
  }
};

export const cacheSet = async (key, value, ttl = 300) => {
  try {
    await redisClient.setex(key, ttl, JSON.stringify(value));
    return true;
  } catch (error) {
    logger.error(`Cache set error: ${error.message}`);
    return false;
  }
};

export const cacheDelete = async (key) => {
  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    logger.error(`Cache delete error: ${error.message}`);
    return false;
  }
};

export const cacheDeletePattern = async (pattern) => {
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
    }
    return true;
  } catch (error) {
    logger.error(`Cache delete pattern error: ${error.message}`);
    return false;
  }
};

export const incrementCache = async (key) => {
  try {
    return await redisClient.incr(key);
  } catch (error) {
    logger.error(`Cache increment error: ${error.message}`);
    return null;
  }
};

export const decrementCache = async (key) => {
  try {
    return await redisClient.decr(key);
  } catch (error) {
    logger.error(`Cache decrement error: ${error.message}`);
    return null;
  }
};

export default { connectRedis, getRedisClient, cacheGet, cacheSet, cacheDelete, cacheDeletePattern, incrementCache, decrementCache };
