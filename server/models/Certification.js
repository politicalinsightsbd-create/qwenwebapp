import mongoose from 'mongoose';

const certificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Certification name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    organization: {
      type: String,
      required: [true, 'Organization is required'],
      trim: true,
      maxlength: [150, 'Organization cannot exceed 150 characters'],
    },
    issueDate: {
      type: Date,
      required: [true, 'Issue date is required'],
    },
    expiryDate: {
      type: Date,
    },
    credentialId: {
      type: String,
      trim: true,
      default: '',
    },
    credentialUrl: {
      type: String,
      trim: true,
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
certificationSchema.index({ userId: 1, issueDate: -1 });

// Validate that expiry date is after issue date
certificationSchema.pre('validate', function(next) {
  if (this.expiryDate && this.issueDate && this.expiryDate < this.issueDate) {
    const error = new Error('Expiry date must be after issue date');
    error.name = 'ValidationError';
    return next(error);
  }
  next();
});

export default mongoose.model('Certification', certificationSchema);
