import jwt from 'jsonwebtoken';
import { promisify } from 'util';
import User from '../models/User.js';
import logger from './logger.js';
import { getRedisClient, cacheSet } from '../config/redis.js';

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });
};

const signRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
};

export const generateTokens = async (userId) => {
  const accessToken = signToken(userId);
  const refreshToken = signRefreshToken(userId);

  // Store refresh token in Redis for invalidation on logout
  const redisClient = await getRedisClient();
  await redisClient.setex(`refresh_token:${userId}`, 7 * 24 * 60 * 60, refreshToken);

  return { accessToken, refreshToken };
};

export const verifyToken = async (token) => {
  try {
    const decoded = await promisify(jwt.verify)(token, process.env.JWT_ACCESS_SECRET);
    return decoded;
  } catch (error) {
    logger.error(`Token verification failed: ${error.message}`);
    throw new Error('Invalid or expired token');
  }
};

export const verifyRefreshToken = async (token) => {
  try {
    const decoded = await promisify(jwt.verify)(token, process.env.JWT_REFRESH_SECRET);
    
    // Check if token is blacklisted in Redis
    const redisClient = await getRedisClient();
    const isBlacklisted = await redisClient.get(`blacklist:${token}`);
    
    if (isBlacklisted) {
      throw new Error('Token has been revoked');
    }

    return decoded;
  } catch (error) {
    logger.error(`Refresh token verification failed: ${error.message}`);
    throw new Error('Invalid or expired refresh token');
  }
};

export const blacklistToken = async (token, expiresAt) => {
  try {
    const redisClient = await getRedisClient();
    const ttl = Math.floor((expiresAt - Date.now()) / 1000);
    if (ttl > 0) {
      await redisClient.setex(`blacklist:${token}`, ttl, 'blacklisted');
    }
  } catch (error) {
    logger.error(`Failed to blacklist token: ${error.message}`);
  }
};

export const extractTokenFromHeader = (authHeader) => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.split(' ')[1];
};

export const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    logger.error(`Token decode failed: ${error.message}`);
    return null;
  }
};

export default { generateTokens, verifyToken, verifyRefreshToken, blacklistToken, extractTokenFromHeader, decodeToken };
