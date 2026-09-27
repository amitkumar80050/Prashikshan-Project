const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

/**
 * Pre-aggregated snapshots for expensive dashboard metrics (e.g. monthly
 * placement rate trends). Most analytics.service.js queries compute live
 * from source collections — this exists for the handful of metrics worth
 * caching (see cachePlacementTrend below) so dashboards don't re-run a
 * full aggregation pipeline on every page load.
 */
const analyticsSchema = new Schema(
  {
    scopeType: { type: String, enum: ['platform', 'college', 'company', 'student'], required: true, index: true },
    scopeId: { type: Schema.Types.ObjectId, index: true },
    metric: { type: String, required: true, index: true },
    value: { type: Schema.Types.Mixed },
    periodStart: { type: Date },
    periodEnd: { type: Date },
  },
  { timestamps: true }
);

analyticsSchema.plugin(softDeletePlugin);
analyticsSchema.index({ scopeType: 1, scopeId: 1, metric: 1, periodStart: 1 });

module.exports = mongoose.models.Analytics || mongoose.model('Analytics', analyticsSchema);