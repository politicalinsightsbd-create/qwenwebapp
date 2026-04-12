import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    image: {
      url: { type: String },
      publicId: { type: String },
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
      index: true,
    },
    replies: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
    }],
    isEdited: {
      type: Boolean,
      default: false,
    },
    reportedBy: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      reason: {
        type: String,
        enum: ['spam', 'harassment', 'misinformation', 'hate-speech', 'violence', 'other'],
      },
      reportedAt: {
        type: Date,
        default: Date.now,
      },
    }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for efficient queries
commentSchema.index({ postId: 1, createdAt: -1 });
commentSchema.index({ parentId: 1, createdAt: -1 });
commentSchema.index({ userId: 1, createdAt: -1 });

// Virtual for like count
commentSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

// Virtual for reply count
commentSchema.virtual('replyCount').get(function() {
  return this.replies.length;
});

// Check if user has liked
commentSchema.methods.hasLiked = function(userId) {
  return this.likes.some(id => id.toString() === userId.toString());
};

// Add like
commentSchema.methods.addLike = function(userId) {
  if (!this.hasLiked(userId)) {
    this.likes.push(userId);
  }
};

// Remove like
commentSchema.methods.removeLike = function(userId) {
  this.likes = this.likes.filter(id => id.toString() !== userId.toString());
};

// Report comment
commentSchema.methods.report = function(userId, reason) {
  const existing = this.reportedBy.find(r => r.userId.toString() === userId.toString());
  if (!existing) {
    this.reportedBy.push({ userId, reason, reportedAt: new Date() });
  }
};

export default mongoose.model('Comment', commentSchema);
