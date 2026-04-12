import mongoose from 'mongoose';

const storySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    media: {
      url: { type: String, required: true },
      publicId: { type: String },
      type: {
        type: String,
        enum: ['image', 'video'],
        required: true,
      },
    },
    text: {
      type: String,
      trim: true,
      maxlength: [500, 'Story text cannot exceed 500 characters'],
      default: '',
    },
    background: {
      type: String,
      default: '#1a1a2e',
    },
    viewers: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      viewedAt: {
        type: Date,
        default: Date.now,
      },
    }],
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 }, // TTL index for auto-deletion
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
storySchema.index({ userId: 1, createdAt: -1 });

// Set expiresAt to 24 hours from creation by default
storySchema.pre('save', function(next) {
  if (!this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  }
  next();
});

// Check if user has viewed
storySchema.methods.hasViewed = function(userId) {
  return this.viewers.some(v => v.userId.toString() === userId.toString());
};

// Add viewer
storySchema.methods.addViewer = function(userId) {
  if (!this.hasViewed(userId)) {
    this.viewers.push({ userId, viewedAt: new Date() });
  }
};

export default mongoose.model('Story', storySchema);
