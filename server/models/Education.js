import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    institution: {
      type: String,
      required: [true, 'Institution name is required'],
      trim: true,
      maxlength: [200, 'Institution name cannot exceed 200 characters'],
    },
    degree: {
      type: String,
      required: [true, 'Degree is required'],
      trim: true,
      maxlength: [150, 'Degree cannot exceed 150 characters'],
    },
    field: {
      type: String,
      required: [true, 'Field of study is required'],
      trim: true,
      maxlength: [150, 'Field cannot exceed 150 characters'],
    },
    startYear: {
      type: Number,
      required: [true, 'Start year is required'],
      min: [1900, 'Start year must be after 1900'],
      max: [new Date().getFullYear(), 'Start year cannot be in the future'],
    },
    endYear: {
      type: Number,
      min: [1900, 'End year must be after 1900'],
      max: [new Date().getFullYear() + 5, 'End year cannot be too far in the future'],
    },
    grade: {
      type: String,
      trim: true,
      maxlength: [50, 'Grade cannot exceed 50 characters'],
      default: '',
    },
    activities: {
      type: String,
      maxlength: [1000, 'Activities cannot exceed 1000 characters'],
      default: '',
    },
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
educationSchema.index({ userId: 1, createdAt: -1 });

// Validate that end year is after start year
educationSchema.pre('validate', function(next) {
  if (this.endYear && this.startYear && this.endYear < this.startYear) {
    const error = new Error('End year must be after start year');
    error.name = 'ValidationError';
    return next(error);
  }
  next();
});

export default mongoose.model('Education', educationSchema);
