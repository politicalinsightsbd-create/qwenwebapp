import mongoose from 'mongoose';

const connectionSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'blocked'],
      default: 'pending',
      index: true,
    },
    mutualCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to prevent duplicate connections
connectionSchema.index({ senderId: 1, receiverId: 1 }, { unique: true });

// Index for finding connections by status
connectionSchema.index({ receiverId: 1, status: 1 });

// Update mutual connections count
connectionSchema.methods.updateMutualCount = async function() {
  const Connection = mongoose.model('Connection');
  
  // Get sender's accepted connections
  const senderConnections = await Connection.find({
    senderId: this.senderId,
    status: 'accepted',
  }).select('receiverId');
  
  // Get receiver's accepted connections
  const receiverConnections = await Connection.find({
    senderId: this.receiverId,
    status: 'accepted',
  }).select('receiverId');
  
  // Also get reverse connections (where user is receiver)
  const senderConnectionsAsReceiver = await Connection.find({
    receiverId: this.senderId,
    status: 'accepted',
  }).select('senderId');
  
  const receiverConnectionsAsReceiver = await Connection.find({
    receiverId: this.receiverId,
    status: 'accepted',
  }).select('senderId');
  
  // Combine all connection IDs
  const senderIds = new Set([
    ...senderConnections.map(c => c.receiverId.toString()),
    ...senderConnectionsAsReceiver.map(c => c.senderId.toString()),
  ]);
  
  const receiverIds = new Set([
    ...receiverConnections.map(c => c.receiverId.toString()),
    ...receiverConnectionsAsReceiver.map(c => c.senderId.toString()),
  ]);
  
  // Count mutual connections
  let mutualCount = 0;
  senderIds.forEach(id => {
    if (receiverIds.has(id)) {
      mutualCount++;
    }
  });
  
  this.mutualCount = mutualCount;
  return mutualCount;
};

export default mongoose.model('Connection', connectionSchema);
