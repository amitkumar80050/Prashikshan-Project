const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['direct', 'group', 'team'], default: 'direct' },
    title: String, // group & team chats
    description: String,
    avatar: String,
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'ProjectTeam' }, // team chats
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // group & team chats
    lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
    lastActivityAt: { type: Date, default: Date.now, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

chatSchema.index({ participants: 1 });

module.exports = mongoose.models.Chat || mongoose.model('Chat', chatSchema);