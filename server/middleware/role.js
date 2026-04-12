export const admin = async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.',
    });
  }
  next();
};

export const moderator = async (req, res, next) => {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'moderator')) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Moderator or admin privileges required.',
    });
  }
  next();
};

export const adminOrModerator = async (req, res, next) => {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'moderator')) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Moderator or admin privileges required.',
    });
  }
  next();
};

export default { admin, moderator, adminOrModerator };
