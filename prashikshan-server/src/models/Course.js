const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

const videoSchema = new Schema(
  { title: String, url: String, durationSec: Number },
  { _id: true }
);

const resourceSchema = new Schema(
  { title: String, url: String, type: { type: String, enum: ['pdf', 'link', 'zip', 'other'], default: 'other' } },
  { _id: true }
);

const moduleSchema = new Schema(
  {
    title: { type: String, required: true },
    order: { type: Number, default: 0 },
    videos: [videoSchema],
    resources: [resourceSchema],
  },
  { _id: true }
);

const courseSchema = new Schema(
  {
    title: { type: String, required: true, index: 'text' },
    description: { type: String, index: 'text' },
    trainerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, index: true },
    thumbnailUrl: { type: String },
    price: { type: Number, default: 0 },

    modules: [moduleSchema],
    batchIds: [{ type: Schema.Types.ObjectId, ref: 'Batch' }],

    totalVideoCount: { type: Number, default: 0 }, // denormalized for fast progress % calc
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft', index: true },
  },
  { timestamps: true }
);

courseSchema.plugin(softDeletePlugin);

// Keep totalVideoCount in sync so progress calculations never have to
// walk the full modules/videos tree on every request.
courseSchema.pre('save', function recalcVideoCount(next) {
  if (this.isModified('modules')) {
    this.totalVideoCount = this.modules.reduce((sum, m) => sum + (m.videos?.length || 0), 0);
  }
  next();
});

module.exports = mongoose.model('Course', courseSchema);