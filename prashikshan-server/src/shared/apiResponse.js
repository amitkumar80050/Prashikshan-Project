/**
 * Every successful response uses this shape so the frontend can rely on
 * a single envelope: { success, message, data, meta }.
 */
function sendSuccess(res, opts = {}) {
  const { statusCode = 200, message = 'Success', data = null, meta = null } = opts;
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
}

/**
 * Flexible wrapper supporting either sendSuccess(res, { statusCode, data, message })
 * or legacy apiResponse(res, statusCode, data, message)
 */
function apiResponse(res, statusCode = 200, data = null, message = 'Success', meta = null) {
  if (typeof statusCode === 'object' && statusCode !== null && data === null && message === 'Success') {
    return sendSuccess(res, statusCode);
  }
  return sendSuccess(res, { statusCode, data, message, meta });
}

apiResponse.sendSuccess = sendSuccess;
apiResponse.apiResponse = apiResponse;
apiResponse.ok = (res, data = null, message = 'Success', meta = null) => sendSuccess(res, { statusCode: 200, data, message, meta });
apiResponse.created = (res, data = null, message = 'Created', meta = null) => sendSuccess(res, { statusCode: 201, data, message, meta });
apiResponse.noContent = (res) => res.status(204).send();

module.exports = apiResponse;
