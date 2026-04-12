import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: [50, 'Skill name cannot exceed 50 characters'],
      lowercase: true,
    },
    endorsements: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      date: {
        type: Date,
        default: Date.now,
      },
    }],
  },
  {
    timestamps: true,
  }
);

// Compound index to prevent duplicate skills per user
skillSchema.index({ userId: 1, name: 1 }, { unique: true });

// Index for endorsement queries
skillSchema.index({ 'endorsements.userId': 1 });

// Get endorsement count
skillSchema.virtual('endorsementCount').get(function() {
  return this.endorsements.length;
});

// Check if user has already endorsed
skillSchema.methods.hasEndorsed = function(userId) {
  return this.endorsements.some(e => e.userId.toString() === userId.toString());
};

// Add endorsement
skillSchema.methods.addEndorsement = function(userId) {
  if (!this.hasEndorsed(userId)) {
    this.endorsements.push({ userId, date: new Date() });
  }
};

// Remove endorsement
skillSchema.methods.removeEndorsement = function(userId) {
  this.endorsements = this.endorsements.filter(e => e.userId.toString() !== userId.toString());
};

export default mongoose.model('Skill', skillSchema);
