const SUPPORTED_LANGUAGES = new Set([
  'en', 'hi', 'bn', 'mr', 'ta', 'te', 'gu', 'kn', 'ml', 'pa', 'or', 'as', 'ur',
]);

const RTL_LANGUAGES = new Set(['ur']);

/**
 * Resolves request language based on:
 * 1. Authenticated user profile preference (req.user.settings.language)
 * 2. Accept-Language HTTP header
 * 3. Default fallback ('en')
 */
function i18nMiddleware(req, res, next) {
  let selectedLanguage = 'en';

  if (req.user?.settings?.language && SUPPORTED_LANGUAGES.has(req.user.settings.language)) {
    selectedLanguage = req.user.settings.language;
  } else if (req.headers['accept-language']) {
    const rawLanguages = req.headers['accept-language']
      .split(',')
      .map((part) => part.split(';')[0].trim().toLowerCase().split('-')[0]);

    for (const lang of rawLanguages) {
      if (SUPPORTED_LANGUAGES.has(lang)) {
        selectedLanguage = lang;
        break;
      }
    }
  }

  req.language = selectedLanguage;
  req.dir = RTL_LANGUAGES.has(selectedLanguage) ? 'rtl' : 'ltr';
  res.setHeader('Content-Language', selectedLanguage);

  next();
}

module.exports = i18nMiddleware;
