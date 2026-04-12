import Joi from 'joi';

export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  username: Joi.string().min(3).max(30).pattern(/^[a-zA-Z0-9_]+$/).optional(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(100).required(),
  headline: Joi.string().max(200).optional(),
  bio: Joi.string().max(1000).optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  twoFactorToken: Joi.string().length(6).optional(),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

export const resetPasswordSchema = Joi.object({
  password: Joi.string().min(8).max(100).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required(),
});

export const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(50).optional(),
  username: Joi.string().min(3).max(30).pattern(/^[a-zA-Z0-9_]+$/).optional(),
  headline: Joi.string().max(200).optional(),
  bio: Joi.string().max(1000).optional(),
  location: Joi.string().max(100).optional(),
  website: Joi.string().uri().optional().allow(''),
  openToWork: Joi.boolean().optional(),
  isPrivate: Joi.boolean().optional(),
});

export const experienceSchema = Joi.object({
  company: Joi.string().min(1).max(100).required(),
  title: Joi.string().min(1).max(100).required(),
  employmentType: Joi.string().valid('full-time', 'part-time', 'contract', 'internship', 'freelance', 'apprenticeship').required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().greater(Joi.ref('startDate')).optional().allow(null),
  current: Joi.boolean().optional(),
  description: Joi.string().max(2000).optional().allow(''),
  location: Joi.string().max(150).optional().allow(''),
  skills: Joi.array().items(Joi.string()).optional(),
});

export const educationSchema = Joi.object({
  institution: Joi.string().min(1).max(200).required(),
  degree: Joi.string().min(1).max(150).required(),
  field: Joi.string().min(1).max(150).required(),
  startYear: Joi.number().min(1900).max(new Date().getFullYear()).required(),
  endYear: Joi.number().min(1900).max(new Date().getFullYear() + 5).optional().allow(null),
  grade: Joi.string().max(50).optional().allow(''),
  activities: Joi.string().max(1000).optional().allow(''),
});

export const skillSchema = Joi.object({
  name: Joi.string().min(1).max(50).required(),
});

export const projectSchema = Joi.object({
  title: Joi.string().min(1).max(150).required(),
  description: Joi.string().min(1).max(2000).required(),
  techStack: Joi.array().items(Joi.string()).optional(),
  liveUrl: Joi.string().uri().optional().allow(''),
  githubUrl: Joi.string().uri().optional().allow(''),
  featured: Joi.boolean().optional(),
});

export const certificationSchema = Joi.object({
  name: Joi.string().min(1).max(200).required(),
  organization: Joi.string().min(1).max(150).required(),
  issueDate: Joi.date().required(),
  expiryDate: Joi.date().greater(Joi.ref('issueDate')).optional().allow(null),
  credentialId: Joi.string().optional().allow(''),
  credentialUrl: Joi.string().uri().optional().allow(''),
});

export const createPostSchema = Joi.object({
  content: Joi.string().max(5000).optional().allow(''),
  visibility: Joi.string().valid('public', 'followers', 'connections', 'private').optional(),
  hashtags: Joi.array().items(Joi.string()).optional(),
  tags: Joi.array().items(Joi.string()).optional(),
  location: Joi.string().max(150).optional().allow(''),
  feeling: Joi.string().max(50).optional().allow(''),
  shareOf: Joi.string().optional().allow(null),
});

export const createCommentSchema = Joi.object({
  text: Joi.string().min(1).max(1000).required(),
  parentId: Joi.string().optional().allow(null),
});

export const createGroupSchema = Joi.object({
  name: Joi.string().min(3).max(100).required(),
  description: Joi.string().min(10).max(2000).required(),
  type: Joi.string().valid('public', 'private', 'secret').optional(),
  rules: Joi.array().items(Joi.string()).optional(),
  tags: Joi.array().items(Joi.string()).optional(),
});

export const updateGroupSchema = Joi.object({
  name: Joi.string().min(3).max(100).optional(),
  description: Joi.string().min(10).max(2000).optional(),
  type: Joi.string().valid('public', 'private', 'secret').optional(),
  rules: Joi.array().items(Joi.string()).optional(),
});

export const sendMessageSchema = Joi.object({
  text: Joi.string().max(2000).optional().allow(''),
  conversationId: Joi.string().required(),
  replyTo: Joi.string().optional().allow(null),
});

export const reactionSchema = Joi.object({
  type: Joi.string().valid('like', 'love', 'haha', 'wow', 'sad', 'angry').required(),
});

export const reportSchema = Joi.object({
  targetType: Joi.string().valid('post', 'comment', 'user', 'group', 'message').required(),
  targetId: Joi.string().required(),
  reason: Joi.string().valid('spam', 'harassment', 'misinformation', 'hate-speech', 'violence', 'nsfw', 'other').required(),
  description: Joi.string().max(1000).optional().allow(''),
});

export const paginationSchema = Joi.object({
  page: Joi.number().min(1).optional(),
  limit: Joi.number().min(1).max(100).optional(),
});

export default {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  experienceSchema,
  educationSchema,
  skillSchema,
  projectSchema,
  certificationSchema,
  createPostSchema,
  createCommentSchema,
  createGroupSchema,
  updateGroupSchema,
  sendMessageSchema,
  reactionSchema,
  reportSchema,
  paginationSchema,
};
