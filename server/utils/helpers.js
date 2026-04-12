import crypto from 'crypto';

export const generateUsername = (name) => {
  const baseUsername = name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .join('_')
    .substring(0, 25);

  const randomSuffix = Math.random().toString(36).substring(2, 7);
  return `${baseUsername}_${randomSuffix}`;
};

export const sanitizeHtml = (html) => {
  if (!html) return '';
  
  // Basic HTML sanitization - in production use a library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/on\w+="[^"]*"/g, '');
};

export const extractHashtags = (text) => {
  if (!text) return [];
  const matches = text.match(/#[a-zA-Z0-9_]+/g);
  return matches ? [...new Set(matches.map(tag => tag.substring(1).toLowerCase()))] : [];
};

export const extractMentions = (text) => {
  if (!text) return [];
  const matches = text.match(/@[a-zA-Z0-9_]+/g);
  return matches ? [...new Set(matches.map(mention => mention.substring(1).toLowerCase()))] : [];
};

export const formatDistanceToNow = (date) => {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now - then) / 1000);

  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60,
  };

  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInUnit);
    if (interval >= 1) {
      return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
    }
  }

  return 'Just now';
};

export const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

export const hashPassword = async (password, saltRounds = 12) => {
  const bcrypt = await import('bcryptjs');
  const salt = await bcrypt.genSalt(saltRounds);
  return await bcrypt.hash(password, salt);
};

export const comparePassword = async (password, hash) => {
  const bcrypt = await import('bcryptjs');
  return await bcrypt.compare(password, hash);
};

export const getDeviceFromUserAgent = (userAgent) => {
  if (!userAgent) return 'Unknown';
  
  if (/mobile/i.test(userAgent)) {
    return 'Mobile';
  } else if (/tablet/i.test(userAgent)) {
    return 'Tablet';
  } else if (/bot|crawler|spider|scraper/i.test(userAgent)) {
    return 'Bot';
  }
  return 'Desktop';
};

export const getClientIP = (req) => {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
         req.headers['x-real-ip'] ||
         req.connection?.remoteAddress ||
         req.socket?.remoteAddress ||
         'unknown';
};

export default {
  generateUsername,
  sanitizeHtml,
  extractHashtags,
  extractMentions,
  formatDistanceToNow,
  generateRandomString,
  hashPassword,
  comparePassword,
  getDeviceFromUserAgent,
  getClientIP,
};
