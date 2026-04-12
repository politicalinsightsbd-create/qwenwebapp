import { v2 as cloudinary } from 'cloudinary';
import logger from '../utils/logger.js';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

logger.info('Cloudinary configured successfully');

// Upload image with options
export const uploadImage = async (file, options = {}) => {
  try {
    const uploadOptions = {
      folder: process.env.CLOUDINARY_UPLOAD_FOLDER || 'social_platform',
      resource_type: 'image',
      transformation: [
        { quality: 'auto:good' },
        { fetch_format: 'auto' },
      ],
      ...options,
    };

    const result = await cloudinary.uploader.upload(file.path, uploadOptions);

    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
    };
  } catch (error) {
    logger.error(`Cloudinary image upload error: ${error.message}`);
    throw new Error('Failed to upload image');
  }
};

// Upload video with options
export const uploadVideo = async (file, options = {}) => {
  try {
    const uploadOptions = {
      folder: process.env.CLOUDINARY_UPLOAD_FOLDER || 'social_platform',
      resource_type: 'video',
      transformation: [
        { quality: 'auto:good' },
        { fetch_format: 'auto' },
      ],
      ...options,
    };

    const result = await cloudinary.uploader.upload(file.path, uploadOptions);

    return {
      url: result.secure_url,
      publicId: result.public_id,
      thumbnail: result.thumbnail_url,
      duration: result.duration,
      format: result.format,
    };
  } catch (error) {
    logger.error(`Cloudinary video upload error: ${error.message}`);
    throw new Error('Failed to upload video');
  }
};

// Delete file by public ID
export const deleteFile = async (publicId, resourceType = 'image') => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    
    if (result.result !== 'ok') {
      logger.warn(`Cloudinary delete warning: ${result.result}`);
    }

    return result.result === 'ok';
  } catch (error) {
    logger.error(`Cloudinary delete error: ${error.message}`);
    throw new Error('Failed to delete file');
  }
};

// Delete multiple files
export const deleteMultipleFiles = async (publicIds, resourceType = 'image') => {
  try {
    const results = await Promise.all(
      publicIds.map((publicId) => deleteFile(publicId, resourceType))
    );
    return results;
  } catch (error) {
    logger.error(`Cloudinary bulk delete error: ${error.message}`);
    throw new Error('Failed to delete multiple files');
  }
};

// Generate optimized URL
export const getOptimizedUrl = (publicId, transformations = {}) => {
  const transformOptions = [];

  if (transformations.width) {
    transformOptions.push({ width: transformations.width });
  }
  if (transformations.height) {
    transformOptions.push({ height: transformations.height });
  }
  if (transformations.crop) {
    transformOptions.push({ crop: transformations.crop });
  }

  transformOptions.push({ quality: 'auto:good' }, { fetch_format: 'auto' });

  return cloudinary.url(publicId, {
    transformation: transformOptions,
  });
};

export default { uploadImage, uploadVideo, deleteFile, deleteMultipleFiles, getOptimizedUrl };
