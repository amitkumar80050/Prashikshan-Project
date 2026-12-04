import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from '../config/languages';

// Import initial bundles
import enCommon from '../locales/en/common.json';
import enNav from '../locales/en/nav.json';
import enSettings from '../locales/en/settings.json';
import enAuth from '../locales/en/auth.json';
import enPublic from '../locales/en/public.json';
import enFooter from '../locales/en/footer.json';
import enErrors from '../locales/en/errors.json';

import hiCommon from '../locales/hi/common.json';
import hiNav from '../locales/hi/nav.json';
import hiSettings from '../locales/hi/settings.json';
import hiAuth from '../locales/hi/auth.json';
import hiPublic from '../locales/hi/public.json';
import hiFooter from '../locales/hi/footer.json';
import hiErrors from '../locales/hi/errors.json';

import enXaCommon from '../locales/en-XA/common.json';

const resources = {
  en: {
    common: enCommon,
    nav: enNav,
    settings: enSettings,
    auth: enAuth,
    public: enPublic,
    footer: enFooter,
    errors: enErrors,
  },
  hi: {
    common: hiCommon,
    nav: hiNav,
    settings: hiSettings,
    auth: hiAuth,
    public: hiPublic,
    footer: hiFooter,
    errors: hiErrors,
  },
  'en-XA': {
    common: enXaCommon,
    nav: enNav,
    settings: enSettings,
    auth: enAuth,
    public: enPublic,
    footer: enFooter,
    errors: enErrors,
  },
};

const supportedLngs = SUPPORTED_LANGUAGES.map((l) => l.code);

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs,
    ns: ['common', 'nav', 'settings', 'auth', 'public', 'footer', 'errors'],
    defaultNS: 'common',
    fallbackNS: 'common',
    keySeparator: '.',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    detection: {
      order: ['localStorage'],
      lookupLocalStorage: 'prashikshan-language',
      caches: ['localStorage'],
    },
    debug: process.env.NODE_ENV === 'development' && false,
  });

export default i18n;
