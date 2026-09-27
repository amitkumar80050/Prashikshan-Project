const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['direct', 'group'], default: 'direct' },
    title: String, // group chats only
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // group chats only
    lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
    lastActivityAt: { type: Date, default: Date.now, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

chatSchema.index({ participants: 1 });

module.exports = mongoose.models.Chat || mongoose.model('Chat', chatSchema);