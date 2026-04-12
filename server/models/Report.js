import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      required: true,
      enum: ['post', 'comment', 'user', 'group', 'message'],
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    reason: {
      type: String,
      required: true,
      enum: ['spam', 'harassment', 'misinformation', 'hate-speech', 'violence', 'nsfw', 'other'],
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'resolved', 'rejected'],
      default: 'pending',
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    resolution: {
      type: String,
      maxlength: [500, 'Resolution cannot exceed 500 characters'],
      default: '',
    },
    actionTaken: {
      type: String,
      enum: ['none', 'warning', 'content_removed', 'account_suspended', 'account_banned'],
      default: 'none',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ targetType: 1, targetId: 1 });
reportSchema.index({ reporterId: 1, createdAt: -1 });
reportSchema.index({ reviewedBy: 1, reviewedAt: -1 });

// Compound index to prevent duplicate reports from same user on same target
reportSchema.index({ reporterId: 1, targetType: 1, targetId: 1 }, { unique: true });

// Mark as reviewed
reportSchema.methods.markAsReviewed = function(adminId, resolution = '', actionTaken = 'none') {
  this.status = 'resolved';
  this.reviewedBy = adminId;
  this.reviewedAt = new Date();
  this.resolution = resolution;
  this.actionTaken = actionTaken;
};

// Reject report
reportSchema.methods.reject = function(adminId, resolution = '') {
  this.status = 'rejected';
  this.reviewedBy = adminId;
  this.reviewedAt = new Date();
  this.resolution = resolution;
  this.actionTaken = 'none';
};

export default mongoose.model('Report', reportSchema);
