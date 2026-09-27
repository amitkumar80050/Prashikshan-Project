const axios = require('axios');
const pdfParse = require('pdf-parse');
const logger = require('../config/logger');

/**
 * Downloads a resume from its stored URL (Cloudinary, etc.) and extracts
 * plain text. Returns null on any failure (unsupported format, fetch
 * error) rather than throwing, so callers can fall back to skills-only
 * analysis instead of hard-failing the whole request.
 */
async function extractResumeText(resumeUrl) {
  if (!resumeUrl) return null;

  try {
    const response = await axios.get(resumeUrl, { responseType: 'arraybuffer' });
    const contentType = response.headers['content-type'] || '';

    if (contentType.includes('pdf') || resumeUrl.toLowerCase().endsWith('.pdf')) {
      const parsed = await pdfParse(response.data);
      return parsed.text;
    }

    logger.warn(`Resume at ${resumeUrl} is not a PDF — skipping text extraction.`);
    return null;
  } catch (err) {
    logger.error(`Failed to extract resume text: ${err.message}`);
    return null;
  }
}

module.exports = { extractResumeText };