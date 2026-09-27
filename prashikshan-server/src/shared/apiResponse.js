/**
 * Every successful response uses this shape so the frontend can rely on
 * a single envelope: { success, message, data, meta }.
 */
function sendSuccess(res, { statusCode = 200, message = 'Success', data = null, meta = null }) {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
}

module.exports = { sendSuccess };
