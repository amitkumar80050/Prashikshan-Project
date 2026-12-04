const axios = require('axios');
const env = require('../../config/env');
const ApiError = require('../../shared/ApiError');

const SUPPORTED_LANGUAGES = new Set([
  'hi', // Hindi
  'bn', // Bengali
  'mr', // Marathi
  'ta', // Tamil
  'te', // Telugu
  'gu', // Gujarati
  'kn', // Kannada
  'ml', // Malayalam
  'pa', // Punjabi
  'or', // Odia
  'as', // Assamese
  'ur', // Urdu
  'en', // English
]);

exports.translateTexts = async ({ texts, target }) => {
  if (
    !Array.isArray(texts) ||
    texts.length < 1 ||
    texts.length > 100 ||
    texts.some((text) => typeof text !== 'string' || text.length > 1000) ||
    !SUPPORTED_LANGUAGES.has(target)
  ) {
    throw ApiError.badRequest('Provide 1–100 text strings and a supported target language');
  }

  if (target === 'en') {
    return texts;
  }

  const payload = {
    q: texts,
    source: 'en',
    target,
    format: 'text',
  };
  if (env.libreTranslateApiKey) payload.api_key = env.libreTranslateApiKey;

  try {
    const { data } = await axios.post(`${env.libreTranslateUrl}/translate`, payload, {
      timeout: 15000,
      headers: { 'Content-Type': 'application/json' },
    });
    const translations = Array.isArray(data)
      ? data.map((item) => item.translatedText)
      : Array.isArray(data.translatedText)
        ? data.translatedText
        : [data.translatedText];

    if (
      translations.length !== texts.length ||
      translations.some((translation) => typeof translation !== 'string')
    ) {
      throw new Error('LibreTranslate returned an invalid translation response');
    }

    return translations;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(502, 'Translation service is unavailable. Please try again later.');
  }
};
