const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

/**
 * Message log for the general-purpose AI Chatbot (platform Q&A/help
 * assistant) — separate from the human-to-human Chat/Message models
 * that Phase 17 introduces, so the two never collide once that phase
 * is built.
 */
const aiChatMessageSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

aiChatMessageSchema.plugin(softDeletePlugin);
aiChatMessageSchema.index({ userId: 1, createdAt: 1 });

module.exports = mongoose.models.AiChatMessage || mongoose.model('AiChatMessage', aiChatMessageSchema);