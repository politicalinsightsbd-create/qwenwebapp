import mongoose from 'mongoose';

const recommendationSchema = new mongoose.Schema(
  {
    fromUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    toUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: [true, 'Recommendation text is required'],
      maxlength: [2000, 'Recommendation cannot exceed 2000 characters'],
    },
    relation: {
      type: String,
      required: [true, 'Relation is required'],
      trim: true,
      maxlength: [100, 'Relation cannot exceed 100 characters'],
    },
    isHidden: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries
recommendationSchema.index({ toUserId: 1, isHidden: 1, createdAt: -1 });
recommendationSchema.index({ fromUserId: 1, createdAt: -1 });

export default mongoose.model('Recommendation', recommendationSchema);
