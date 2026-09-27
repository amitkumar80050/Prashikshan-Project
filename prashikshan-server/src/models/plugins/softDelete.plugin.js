/**
 * Adds isDeleted/deletedAt/createdBy/updatedBy fields to any schema and
 * auto-filters isDeleted:false on find-family queries unless the caller
 * explicitly opts out with { includeDeleted: true } in query options.
 *
 * Usage: schema.plugin(softDeletePlugin);
 */
function softDeletePlugin(schema) {
  schema.add({
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
    createdBy: { type: require('mongoose').Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: require('mongoose').Schema.Types.ObjectId, ref: 'User' },
  });

  const excludeDeleted = function excludeDeleted(next) {
    if (!this.getOptions().includeDeleted) {
      this.where({ isDeleted: { $ne: true } });
    }
    next();
  };

  ['find', 'findOne', 'findOneAndUpdate', 'countDocuments'].forEach((method) => {
    schema.pre(method, excludeDeleted);
  });

  schema.methods.softDelete = function softDelete(userId) {
    this.isDeleted = true;
    this.deletedAt = new Date();
    if (userId) this.updatedBy = userId;
    return this.save();
  };
}

module.exports = softDeletePlugin;
