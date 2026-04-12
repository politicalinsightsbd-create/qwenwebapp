import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedisClient } from '../config/redis.js';
import logger from '../utils/logger.js';

// Create Redis store for rate limiting
const createRedisStore = async () => {
  try {
    const redisClient = await getRedisClient();
    return new RedisStore({
      sendCommand: (...args) => redisClient.call(...args),
    });
  } catch (error) {
    logger.error(`Failed to create Redis store for rate limiting: ${error.message}`);
    return null;
  }
};

// General API rate limiter
export const apiLimiter = async (req, res, next) => {
  try {
    const store = await createRedisStore();
    
    const limiter = rateLimit({
      store: store || undefined,
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
      max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
      message: {
        success: false,
        message: 'Too many requests, please try again later.',
      },
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req) => {
        return req.ip || req.headers['x-forwarded-for'] || 'unknown';
      },
    });

    limiter(req, res, next);
  } catch (error) {
    logger.error(`Rate limiter error: ${error.message}`);
    next();
  }
};

// Auth-specific rate limiter (stricter)
export const authLimiter = async (req, res, next) => {
  try {
    const store = await createRedisStore();
    
    const limiter = rateLimit({
      store: store || undefined,
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
      max: parseInt(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS) || 5,
      message: {
        success: false,
        message: 'Too many authentication attempts, please try again later.',
      },
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req) => {
        return req.ip || req.headers['x-forwarded-for'] || 'unknown';
      },
    });

    limiter(req, res, next);
  } catch (error) {
    logger.error(`Auth rate limiter error: ${error.message}`);
    next();
  }
};

// Upload rate limiter
export const uploadLimiter = async (req, res, next) => {
  try {
    const store = await createRedisStore();
    
    const limiter = rateLimit({
      store: store || undefined,
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 20, // 20 uploads per hour
      message: {
        success: false,
        message: 'Upload limit exceeded. Please try again later.',
      },
      standardHeaders: true,
      legacyHeaders: false,
    });

    limiter(req, res, next);
  } catch (error) {
    logger.error(`Upload rate limiter error: ${error.message}`);
    next();
  }
};

// Message rate limiter
export const messageLimiter = async (req, res, next) => {
  try {
    const store = await createRedisStore();
    
    const limiter = rateLimit({
      store: store || undefined,
      windowMs: 60 * 1000, // 1 minute
      max: 30, // 30 messages per minute
      message: {
        success: false,
        message: 'Message rate limit exceeded. Please slow down.',
      },
      standardHeaders: true,
      legacyHeaders: false,
    });

    limiter(req, res, next);
  } catch (error) {
    logger.error(`Message rate limiter error: ${error.message}`);
    next();
  }
};

export default { apiLimiter, authLimiter, uploadLimiter, messageLimiter };
