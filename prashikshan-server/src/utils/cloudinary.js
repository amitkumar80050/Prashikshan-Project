const logger = require('../config/logger');

let cloudinary = null;
let configured = false;

function getCloudinary() {
  if (configured) return cloudinary;
  configured = true;

  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    logger.warn('Cloudinary configuration is incomplete; avatar upload is disabled.');
    return null;
  }

  try {
    // eslint-disable-next-line global-require
    cloudinary = require('cloudinary').v2;
  } catch (err) {
    logger.warn('cloudinary package is not installed; avatar upload is disabled. Run "npm install cloudinary".');
    return null;
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });

  return cloudinary;
}

function uploadBuffer(buffer, options = {}) {
  const client = getCloudinary();
  if (!client) {
    const err = new Error('Image upload is not configured on this server.');
    err.statusCode = 503;
    return Promise.reject(err);
  }

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      { folder: 'prashikshan/avatars', resource_type: 'image', ...options },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });
}

module.exports = { uploadBuffer };