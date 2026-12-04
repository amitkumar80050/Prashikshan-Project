/**
 * PRASHIKSHAN — Supported Languages Configuration
 * Single source of truth for platform languages and localization configuration.
 */

export const SUPPORTED_LANGUAGES = [
  {
    code: 'en',
    englishName: 'English',
    nativeName: 'English',
    dir: 'ltr',
    locale: 'en-IN',
    fontFamily: 'Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'hi',
    englishName: 'Hindi',
    nativeName: 'हिन्दी',
    dir: 'ltr',
    locale: 'hi-IN',
    fontFamily: '"Noto Sans Devanagari", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'bn',
    englishName: 'Bengali',
    nativeName: 'বাংলা',
    dir: 'ltr',
    locale: 'bn-IN',
    fontFamily: '"Noto Sans Bengali", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'mr',
    englishName: 'Marathi',
    nativeName: 'मराठी',
    dir: 'ltr',
    locale: 'mr-IN',
    fontFamily: '"Noto Sans Devanagari", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'ta',
    englishName: 'Tamil',
    nativeName: 'தமிழ்',
    dir: 'ltr',
    locale: 'ta-IN',
    fontFamily: '"Noto Sans Tamil", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'te',
    englishName: 'Telugu',
    nativeName: 'తెలుగు',
    dir: 'ltr',
    locale: 'te-IN',
    fontFamily: '"Noto Sans Telugu", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'gu',
    englishName: 'Gujarati',
    nativeName: 'ગુજરાતી',
    dir: 'ltr',
    locale: 'gu-IN',
    fontFamily: '"Noto Sans Gujarati", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'kn',
    englishName: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    dir: 'ltr',
    locale: 'kn-IN',
    fontFamily: '"Noto Sans Kannada", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'ml',
    englishName: 'Malayalam',
    nativeName: 'മലയാളം',
    dir: 'ltr',
    locale: 'ml-IN',
    fontFamily: '"Noto Sans Malayalam", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'pa',
    englishName: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    dir: 'ltr',
    locale: 'pa-IN',
    fontFamily: '"Noto Sans Gurmukhi", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'or',
    englishName: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    dir: 'ltr',
    locale: 'or-IN',
    fontFamily: '"Noto Sans Oriya", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'as',
    englishName: 'Assamese',
    nativeName: 'অসমীয়া',
    dir: 'ltr',
    locale: 'as-IN',
    fontFamily: '"Noto Sans Bengali", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'ur',
    englishName: 'Urdu',
    nativeName: 'اردو',
    dir: 'rtl',
    locale: 'ur-IN',
    fontFamily: '"Noto Naskh Arabic", Inter, sans-serif',
    enabled: true,
  },
  {
    code: 'en-XA',
    englishName: 'Pseudo (Debug)',
    nativeName: '[!! Ƥşêũđô !!]',
    dir: 'ltr',
    locale: 'en-IN',
    fontFamily: 'Inter, sans-serif',
    enabled: process.env.NODE_ENV !== 'production',
  },
];

export const DEFAULT_LANGUAGE = 'en';

export const RTL_LANGUAGES = SUPPORTED_LANGUAGES.filter((l) => l.dir === 'rtl').map((l) => l.code);

export function getLanguageConfig(code) {
  if (!code) return SUPPORTED_LANGUAGES[0];
  const normalized = code.toLowerCase().split('-')[0];
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.code === code) ||
    SUPPORTED_LANGUAGES.find((lang) => lang.code === normalized) ||
    SUPPORTED_LANGUAGES[0]
  );
}

export function isRtlLanguage(code) {
  const config = getLanguageConfig(code);
  return config.dir === 'rtl';
}
