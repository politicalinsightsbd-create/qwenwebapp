import mongoose from 'mongoose';
import slugify from 'slugify';

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      maxlength: [100, 'Group name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    coverImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    avatar: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    type: {
      type: String,
      enum: ['public', 'private', 'secret'],
      default: 'public',
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    moderators: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    members: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      joinedAt: {
        type: Date,
        default: Date.now,
      },
      role: {
        type: String,
        enum: ['member', 'moderator', 'admin'],
        default: 'member',
      },
    }],
    pendingRequests: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    rules: [{
      type: String,
      trim: true,
    }],
    tags: [{
      type: String,
      lowercase: true,
    }],
    memberCount: {
      type: Number,
      default: 1,
    },
    postCount: {
      type: Number,
      default: 0,
    },
    bannedUsers: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      bannedAt: {
        type: Date,
        default: Date.now,
      },
      reason: String,
    }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for efficient queries
groupSchema.index({ slug: 1 });
groupSchema.index({ type: 1, memberCount: -1 });
groupSchema.index({ tags: 1 });
groupSchema.index({ name: 'text', description: 'text' });

// Generate slug before saving
groupSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + Math.random().toString(36).substring(2, 8);
  }
  next();
});

// Update member count
groupSchema.methods.updateMemberCount = function() {
  this.memberCount = this.members.length;
};

// Add member
groupSchema.methods.addMember = function(userId, role = 'member') {
  const existing = this.members.find(m => m.userId.toString() === userId.toString());
  if (!existing) {
    this.members.push({ userId, role, joinedAt: new Date() });
    this.updateMemberCount();
  }
};

// Remove member
groupSchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(m => m.userId.toString() !== userId.toString());
  this.updateMemberCount();
};

// Check if user is member
groupSchema.methods.isMember = function(userId) {
  return this.members.some(m => m.userId.toString() === userId.toString());
};

// Check if user is admin or moderator
groupSchema.methods.isAdminOrModerator = function(userId) {
  const member = this.members.find(m => m.userId.toString() === userId.toString());
  return member && (member.role === 'admin' || member.role === 'moderator');
};

// Add pending request
groupSchema.methods.addPendingRequest = function(userId) {
  if (!this.pendingRequests.includes(userId)) {
    this.pendingRequests.push(userId);
  }
};

// Remove pending request
groupSchema.methods.removePendingRequest = function(userId) {
  this.pendingRequests = this.pendingRequests.filter(id => id.toString() !== userId.toString());
};

// Ban user from group
groupSchema.methods.banUser = function(userId, reason = '') {
  this.removeMember(userId);
  const existing = this.bannedUsers.find(b => b.userId.toString() === userId.toString());
  if (!existing) {
    this.bannedUsers.push({ userId, reason, bannedAt: new Date() });
  }
};

// Unban user
groupSchema.methods.unbanUser = function(userId) {
  this.bannedUsers = this.bannedUsers.filter(b => b.userId.toString() !== userId.toString());
};

// Check if user is banned
groupSchema.methods.isBanned = function(userId) {
  return this.bannedUsers.some(b => b.userId.toString() === userId.toString());
};

export default mongoose.model('Group', groupSchema);
