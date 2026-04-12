import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    participants: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    }],
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
    },
    isGroup: {
      type: Boolean,
      default: false,
    },
    groupName: {
      type: String,
      trim: true,
      maxlength: [100, 'Group name cannot exceed 100 characters'],
    },
    groupAvatar: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    groupMembers: [{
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
        enum: ['admin', 'member'],
        default: 'member',
      },
    }],
    unreadCount: {
      type: Map,
      of: Number,
      default: {},
    },
    lastActivity: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for efficient queries
conversationSchema.index({ participants: 1 });
conversationSchema.index({ isGroup: 1, lastActivity: -1 });
conversationSchema.index({ lastActivity: -1 });

// Compound index for direct messages (prevent duplicates)
conversationSchema.index({ participants: 1 }, { 
  partialFilterExpression: { isGroup: false },
  unique: true,
});

// Virtual for message count
conversationSchema.virtual('messageCount', {
  ref: 'Message',
  localField: '_id',
  foreignField: 'conversationId',
  count: true,
});

// Check if user is participant
conversationSchema.methods.isParticipant = function(userId) {
  if (this.isGroup) {
    return this.groupMembers.some(m => m.userId.toString() === userId.toString());
  }
  return this.participants.some(p => p.toString() === userId.toString());
};

// Add participant to group
conversationSchema.methods.addParticipant = function(userId, role = 'member') {
  if (!this.isGroup) return false;
  
  const existing = this.groupMembers.find(m => m.userId.toString() === userId.toString());
  if (!existing) {
    this.groupMembers.push({ userId, role, joinedAt: new Date() });
    if (!this.participants.includes(userId)) {
      this.participants.push(userId);
    }
    return true;
  }
  return false;
};

// Remove participant from group
conversationSchema.methods.removeParticipant = function(userId) {
  if (!this.isGroup) return false;
  
  this.groupMembers = this.groupMembers.filter(m => m.userId.toString() !== userId.toString());
  this.participants = this.participants.filter(p => p.toString() !== userId.toString());
  return true;
};

// Update unread count for user
conversationSchema.methods.updateUnreadCount = function(userId, increment = true) {
  const userIdStr = userId.toString();
  const current = this.unreadCount.get(userIdStr) || 0;
  this.unreadCount.set(userIdStr, Math.max(0, increment ? current + 1 : current - 1));
};

// Reset unread count for user
conversationSchema.methods.resetUnreadCount = function(userId) {
  this.unreadCount.set(userId.toString(), 0);
};

// Update last activity
conversationSchema.methods.updateLastActivity = function(messageId) {
  this.lastActivity = new Date();
  this.lastMessage = messageId;
};

export default mongoose.model('Conversation', conversationSchema);
