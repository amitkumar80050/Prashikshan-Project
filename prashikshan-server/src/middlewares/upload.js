const ApiError = require('../shared/ApiError');
const logger = require('../config/logger');

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_DOC_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_DOC_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

function loadMulter() {
  try {
    // eslint-disable-next-line global-require
    return require('multer');
  } catch (err) {
    logger.error('multer is not installed. Run "npm install multer".');
    return null;
  }
}

function buildUploader({ maxSize, allowedTypes }) {
  const multer = loadMulter();
  if (!multer) return null;

  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxSize },
    fileFilter: (req, file, cb) => {
      if (!allowedTypes.includes(file.mimetype)) {
        return cb(ApiError.badRequest(`File type not allowed. Accepted: ${allowedTypes.join(', ')}`));
      }
      return cb(null, true);
    },
  });
}

const ALLOWED_ATTACHMENT_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOC_TYPES];
const attachmentUploader = buildUploader({ maxSize: MAX_DOC_SIZE, allowedTypes: ALLOWED_ATTACHMENT_TYPES });

function singleAttachmentUpload(fieldName) {
  return (req, res, next) => {
    if (!attachmentUploader) return next(ApiError.internal('File upload is temporarily unavailable.'));
    return attachmentUploader.single(fieldName)(req, res, (err) => (err ? next(ApiError.badRequest(err.message)) : next()));
  };
}



const imageUploader = buildUploader({ maxSize: MAX_IMAGE_SIZE, allowedTypes: ALLOWED_IMAGE_TYPES });
const docUploader = buildUploader({ maxSize: MAX_DOC_SIZE, allowedTypes: ALLOWED_DOC_TYPES });

function singleImageUpload(fieldName) {
  return (req, res, next) => {
    if (!imageUploader) return next(ApiError.internal('File upload is temporarily unavailable.'));
    return imageUploader.single(fieldName)(req, res, (err) => (err ? next(ApiError.badRequest(err.message)) : next()));
  };
}

function singleDocumentUpload(fieldName) {
  return (req, res, next) => {
    if (!docUploader) return next(ApiError.internal('File upload is temporarily unavailable.'));
    return docUploader.single(fieldName)(req, res, (err) => (err ? next(ApiError.badRequest(err.message)) : next()));
  };
}

module.exports = { singleImageUpload, singleDocumentUpload, singleAttachmentUpload };