import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    text: {
      type: String,
      trim: true,
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
      default: '',
    },
    media: {
      url: { type: String },
      publicId: { type: String },
      type: {
        type: String,
        enum: ['image', 'video', 'file', 'audio'],
      },
    },
    reactions: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      emoji: {
        type: String,
        required: true,
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    }],
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedFor: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
    },
    editedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1, createdAt: -1 });

// Virtual for reaction count
messageSchema.virtual('reactionCount').get(function() {
  return this.reactions.length;
});

// Check if user has reacted with specific emoji
messageSchema.methods.hasReacted = function(userId, emoji) {
  return this.reactions.some(r => r.userId.toString() === userId.toString() && r.emoji === emoji);
};

// Add or update reaction
messageSchema.methods.addReaction = function(userId, emoji) {
  const existing = this.reactions.findIndex(r => r.userId.toString() === userId.toString());
  if (existing >= 0) {
    if (this.reactions[existing].emoji === emoji) {
      // Toggle off if same emoji
      this.reactions.splice(existing, 1);
    } else {
      this.reactions[existing].emoji = emoji;
    }
  } else {
    this.reactions.push({ userId, emoji });
  }
};

// Remove reaction
messageSchema.methods.removeReaction = function(userId) {
  this.reactions = this.reactions.filter(r => r.userId.toString() !== userId.toString());
};

// Mark as read
messageSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = new Date();
};

// Delete for user
messageSchema.methods.deleteFor = function(userId) {
  if (!this.deletedFor.includes(userId)) {
    this.deletedFor.push(userId);
  }
  // If all users have deleted, mark as fully deleted
  // This should be handled by the conversation logic
};

export default mongoose.model('Message', messageSchema);
