import mongoose from 'mongoose';

const hashtagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-zA-Z0-9_]+$/, 'Hashtag can only contain letters, numbers, and underscores'],
    },
    postCount: {
      type: Number,
      default: 0,
    },
    trendingScore: {
      type: Number,
      default: 0,
    },
    lastUsed: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
hashtagSchema.index({ name: 1 });
hashtagSchema.index({ trendingScore: -1, postCount: -1 });
hashtagSchema.index({ lastUsed: -1 });

// Text search index
hashtagSchema.index({ name: 'text' });

// Increment post count
hashtagSchema.methods.incrementPostCount = function() {
  this.postCount += 1;
  this.lastUsed = new Date();
};

// Decrement post count
hashtagSchema.methods.decrementPostCount = function() {
  this.postCount = Math.max(0, this.postCount - 1);
};

// Update trending score based on recent activity
hashtagSchema.statics.calculateTrendingScore = async function(hashtag) {
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  
  // Count posts in the last hour and day
  const Post = mongoose.model('Post');
  const hourlyPosts = await Post.countDocuments({
    hashtags: hashtag.name,
    createdAt: { $gte: oneHourAgo },
  });
  
  const dailyPosts = await Post.countDocuments({
    hashtags: hashtag.name,
    createdAt: { $gte: oneDayAgo },
  });
  
  // Calculate trending score (weighted formula)
  // Recent posts have more weight
  const score = (hourlyPosts * 10) + (dailyPosts * 2) + (hashtag.postCount * 0.1);
  
  hashtag.trendingScore = score;
  return score;
};

export default mongoose.model('Hashtag', hashtagSchema);
