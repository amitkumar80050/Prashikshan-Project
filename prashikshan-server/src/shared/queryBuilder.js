/**
 * Shared query-builder for list endpoints. Every module's "list" controller
 * calls this instead of re-implementing pagination/sort/search by hand.
 *
 * Supported query params: page, limit, sort, search, and arbitrary filter fields.
 */
async function buildQuery(Model, reqQuery, { searchFields = [], defaultSort = '-createdAt' } = {}) {
  const page = Math.max(parseInt(reqQuery.page, 10) || 1, 1);
  const limit = Math.min(parseInt(reqQuery.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const filter = {};
  Object.keys(reqQuery).forEach((key) => {
    if (!['page', 'limit', 'sort', 'search'].includes(key)) {
      filter[key] = reqQuery[key];
    }
  });

  if (reqQuery.search && searchFields.length) {
    filter.$or = searchFields.map((field) => ({
      [field]: { $regex: reqQuery.search, $options: 'i' },
    }));
  }

  const sort = reqQuery.sort || defaultSort;

  const [items, total] = await Promise.all([
    Model.find(filter).sort(sort).skip(skip).limit(limit),
    Model.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

module.exports = buildQuery;
