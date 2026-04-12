import User from '../models/User.js';
import logger from '../utils/logger.js';

export const blockCheck = async (req, res, next) => {
  try {
    // If no user is authenticated, skip
    if (!req.user) {
      return next();
    }

    // Check if requesting user is blocked by the target user (if target specified)
    const targetUserId = req.params.userId || req.params.id;
    
    if (targetUserId) {
      const targetUser = await User.findById(targetUserId);
      
      if (targetUser && targetUser.blockedUsers.includes(req.user._id)) {
        return res.status(403).json({
          success: false,
          message: 'You are blocked by this user',
        });
      }
    }

    // Check if any blocked users are involved in the operation
    if (req.body.userId) {
      const bodyUser = await User.findById(req.body.userId);
      if (bodyUser && bodyUser.blockedUsers.includes(req.user._id)) {
        return res.status(403).json({
          success: false,
          message: 'You are blocked by this user',
        });
      }
    }

    next();
  } catch (error) {
    logger.error(`Block check middleware error: ${error.message}`);
    next();
  }
};

export default { blockCheck };
