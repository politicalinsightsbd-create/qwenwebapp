import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      default: null,
      index: true,
    },
    content: {
      type: String,
      trim: true,
      maxlength: [5000, 'Post content cannot exceed 5000 characters'],
      default: '',
    },
    images: [{
      url: { type: String },
      publicId: { type: String },
    }],
    video: {
      url: { type: String },
      publicId: { type: String },
      thumbnail: { type: String },
    },
    visibility: {
      type: String,
      enum: ['public', 'followers', 'connections', 'private'],
      default: 'public',
    },
    reactions: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      type: {
        type: String,
        enum: ['like', 'love', 'haha', 'wow', 'sad', 'angry'],
        default: 'like',
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    }],
    tags: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    hashtags: [{
      type: String,
      lowercase: true,
    }],
    location: {
      type: String,
      trim: true,
      maxlength: [150, 'Location cannot exceed 150 characters'],
      default: '',
    },
    feeling: {
      type: String,
      trim: true,
      default: '',
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isEdited: {
      type: Boolean,
      default: false,
    },
    shares: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      date: {
        type: Date,
        default: Date.now,
      },
    }],
    savedBy: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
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
    shareOf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for efficient queries
postSchema.index({ createdAt: -1 });
postSchema.index({ userId: 1, createdAt: -1 });
postSchema.index({ groupId: 1, createdAt: -1 });
postSchema.index({ hashtags: 1 });
postSchema.index({ 'reactions.userId': 1 });
postSchema.index({ visibility: 1, createdAt: -1 });

// Text search index
postSchema.index({ content: 'text', hashtags: 'text' });

// Virtual for reaction counts by type
postSchema.virtual('reactionCounts').get(function() {
  const counts = { like: 0, love: 0, haha: 0, wow: 0, sad: 0, angry: 0 };
  this.reactions.forEach(r => {
    counts[r.type] = (counts[r.type] || 0) + 1;
  });
  return counts;
});

// Virtual for total reaction count
postSchema.virtual('totalReactions').get(function() {
  return this.reactions.length;
});

// Virtual for comment count (populated via aggregation)
postSchema.virtual('commentCount', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'postId',
  count: true,
});

// Virtual for share count
postSchema.virtual('shareCount').get(function() {
  return this.shares.length;
});

// Check if user has reacted
postSchema.methods.hasReacted = function(userId) {
  return this.reactions.some(r => r.userId.toString() === userId.toString());
};

// Add or update reaction
postSchema.methods.addReaction = function(userId, type) {
  const existing = this.reactions.findIndex(r => r.userId.toString() === userId.toString());
  if (existing >= 0) {
    this.reactions[existing].type = type;
  } else {
    this.reactions.push({ userId, type });
  }
};

// Remove reaction
postSchema.methods.removeReaction = function(userId) {
  this.reactions = this.reactions.filter(r => r.userId.toString() !== userId.toString());
};

// Share post
postSchema.methods.share = function(userId) {
  if (!this.hasShared(userId)) {
    this.shares.push({ userId, date: new Date() });
  }
};

// Check if user has shared
postSchema.methods.hasShared = function(userId) {
  return this.shares.some(s => s.userId.toString() === userId.toString());
};

// Save post
postSchema.methods.saveByUser = function(userId) {
  if (!this.savedBy.includes(userId)) {
    this.savedBy.push(userId);
  }
};

// Unsave post
postSchema.methods.unsaveByUser = function(userId) {
  this.savedBy = this.savedBy.filter(id => id.toString() !== userId.toString());
};

// Report post
postSchema.methods.report = function(userId, reason) {
  const existing = this.reportedBy.find(r => r.userId.toString() === userId.toString());
  if (!existing) {
    this.reportedBy.push({ userId, reason, reportedAt: new Date() });
  }
};

export default mongoose.model('Post', postSchema);
