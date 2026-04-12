const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');
const AppError = require('../utils/appError');

// Configure Cloudinary storage for Multer
const cloudinaryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let folder = 'social_platform';
    let resourceType = 'auto';
    let transformation = [];

    // Determine folder and resource type based on route
    if (req.path.includes('/avatar') || req.path.includes('/cover')) {
      folder = 'social_platform/profiles';
      resourceType = 'image';
      transformation = [
        { width: 500, height: 500, crop: 'fill', gravity: 'face' },
        { quality: 'auto:good' }
      ];
    } else if (req.path.includes('/posts') || req.path.includes('/stories')) {
      folder = 'social_platform/posts';
      if (file.mimetype.startsWith('video/')) {
        resourceType = 'video';
        transformation = [
          { width: 1280, height: 720, crop: 'limit' },
          { quality: 'auto:good' }
        ];
      } else {
        resourceType = 'image';
        transformation = [
          { width: 1080, height: 1080, crop: 'limit' },
          { quality: 'auto:good' }
        ];
      }
    } else if (req.path.includes('/groups')) {
      folder = 'social_platform/groups';
      resourceType = 'image';
      transformation = [
        { width: 800, height: 600, crop: 'limit' },
        { quality: 'auto:good' }
      ];
    } else if (req.path.includes('/messages')) {
      folder = 'social_platform/messages';
      resourceType = 'auto';
    } else if (req.path.includes('/experience') || req.path.includes('/education') || req.path.includes('/certifications') || req.path.includes('/projects')) {
      folder = 'social_platform/profile_sections';
      resourceType = 'image';
      transformation = [
        { width: 400, height: 400, crop: 'limit' },
        { quality: 'auto:good' }
      ];
    }

    return {
      folder: folder,
      resource_type: resourceType,
      transformation: transformation,
      public_id: `${Date.now()}-${Math.round(Math.random() * 1E9)}`
    };
  }
});

// File filter function
const fileFilter = (req, file, cb) => {
  // Allowed image types
  const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  
  // Allowed video types
  const allowedVideoTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo'];
  
  // Check if it's an image
  if (file.mimetype.startsWith('image/')) {
    if (!allowedImageTypes.includes(file.mimetype)) {
      return cb(new AppError('Invalid image type. Only JPEG, PNG, GIF, and WebP are allowed.', 400), false);
    }
  }
  // Check if it's a video
  else if (file.mimetype.startsWith('video/')) {
    if (!allowedVideoTypes.includes(file.mimetype)) {
      return cb(new AppError('Invalid video type. Only MP4, MOV, and AVI are allowed.', 400), false);
    }
  }
  // Reject other file types
  else {
    return cb(new AppError('Only image and video files are allowed.', 400), false);
  }
  
  cb(null, true);
};

// Multer upload configuration
const upload = multer({
  storage: cloudinaryStorage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit for images/videos
    files: 10 // Maximum 10 files per request
  }
});

// Middleware for single image upload (avatar, cover, etc.)
const uploadSingleImage = (fieldName) => {
  return upload.single(fieldName);
};

// Middleware for multiple image uploads (post images, etc.)
const uploadMultipleImages = (fieldName, maxCount = 10) => {
  return upload.array(fieldName, maxCount);
};

// Middleware for mixed file uploads (images and videos)
const uploadMixedFiles = (fieldName, maxCount = 10) => {
  return upload.array(fieldName, maxCount);
};

// Error handling middleware for multer
const handleMulterErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('File size too large. Maximum size is 50MB.', 400));
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return next(new AppError(`Too many files. Maximum ${err.maxCount} files allowed.`, 400));
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return next(new AppError('Unexpected field in file upload.', 400));
    }
    return next(new AppError(`Multer error: ${err.message}`, 400));
  }
  
  if (err) {
    return next(err);
  }
  
  next();
};

// Validate file presence middleware
const validateFilePresence = (fieldName, isRequired = true) => {
  return (req, res, next) => {
    if (isRequired && !req.file && !req.files) {
      return next(new AppError(`No file uploaded. Please upload a ${fieldName} file.`, 400));
    }
    
    if (Array.isArray(req.files) && req.files.length === 0 && isRequired) {
      return next(new AppError(`No files uploaded. Please upload at least one ${fieldName} file.`, 400));
    }
    
    next();
  };
};

module.exports = {
  upload,
  uploadSingleImage,
  uploadMultipleImages,
  uploadMixedFiles,
  handleMulterErrors,
  validateFilePresence
};
