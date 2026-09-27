const mongoose = require('mongoose');

const cmsPageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true }, // e.g. 'about-us', 'privacy-policy'
    title: { type: String, required: true },
    content: { type: String, required: true }, // HTML or Markdown, rendered client-side
    isPublished: { type: Boolean, default: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.models.CmsPage || mongoose.model('CmsPage', cmsPageSchema);