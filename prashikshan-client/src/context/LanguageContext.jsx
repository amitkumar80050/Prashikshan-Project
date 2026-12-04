import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import i18n from '../i18n';
import {
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  getLanguageConfig,
  isRtlLanguage,
} from '../config/languages';
import axiosInstance from '../services/axiosInstance';
import { translate as legacyTranslate } from '../i18n/translations';
import { applyFullPageTranslation, initPageTranslator } from '../services/pageTranslation';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('prashikshan-language') || DEFAULT_LANGUAGE;
  });

  const translationCache = useRef(new Map());

  // Only initialize translation engine if user has an explicitly saved non-English language
  useEffect(() => {
    const saved = localStorage.getItem('prashikshan-language');
    if (saved && saved !== 'en' && saved !== 'en-XA') {
      initPageTranslator();
    }
  }, []);

  // Apply language, direction (LTR/RTL), full-page translation and screen reader notification
  useEffect(() => {
    const config = getLanguageConfig(language);
    const dir = config.dir || 'ltr';

    document.documentElement.setAttribute('lang', config.code);
    document.documentElement.setAttribute('dir', dir);
    localStorage.setItem('prashikshan-language', language);

    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }

    // Accessible screen reader live region announcement
    const announcer = document.getElementById('a11y-announcer');
    if (announcer) {
      announcer.textContent = `Language switched to ${config.nativeName} (${config.englishName})`;
    }

    // When English: ensure no translation engine runs and DOM stays original English.
    // When non-English: activate translator and translate DOM to target Indian language.
    if (language !== 'en' && language !== 'en-XA') {
      initPageTranslator();
      applyFullPageTranslation(language);
    } else {
      applyFullPageTranslation('en');
    }
  }, [language]);

  const setLanguage = useCallback((code) => {
    const config = getLanguageConfig(code);
    setLanguageState(config.code);
    i18n.changeLanguage(config.code);

    if (config.code !== 'en' && config.code !== 'en-XA') {
      initPageTranslator();
      applyFullPageTranslation(config.code);
    } else {
      applyFullPageTranslation('en');
    }
  }, []);

  /**
   * Unified translation helper
   * Checks i18n namespace keys first (e.g. 'nav.dashboard', 'common.actions.save'),
   * falls back to legacy string translations, and finally returns the key itself.
   */
  const t = useCallback(
    (key, options = {}) => {
      if (!key) return '';
      
      // If options is a string, treat it as fallback text
      const defaultText = typeof options === 'string' ? options : options.defaultValue;
      const opts = typeof options === 'object' ? options : {};

      // 1. Try i18next (dot notation: 'namespace.key' or 'key')
      if (i18n.exists(key)) {
        return i18n.t(key, opts);
      }

      // Check with common or nav prefix if not provided
      if (!key.includes('.')) {
        const navKey = `nav.${key}`;
        if (i18n.exists(navKey)) return i18n.t(navKey, opts);

        const commonKey = `common.actions.${key}`;
        if (i18n.exists(commonKey)) return i18n.t(commonKey, opts);
      }

      // 2. Fall back to legacy dictionary if available
      const legacyResult = legacyTranslate(key, language);
      if (legacyResult && legacyResult !== key) {
        return legacyResult;
      }

      // 3. Fallback to provided default or original key
      return defaultText !== undefined ? defaultText : key;
    },
    [language]
  );

  /**
   * Translates dynamic text batches (e.g. course descriptions, student notes)
   */
  const translateTexts = useCallback(
    async (texts, target = language) => {
      if (target === 'en' || !texts || texts.length === 0) return texts;

      const uncached = [...new Set(texts)].filter(
        (text) => !translationCache.current.has(`${target}:${text}`)
      );

      if (uncached.length > 0) {
        try {
          const { data } = await axiosInstance.post('/translation/translate', {
            texts: uncached,
            target,
          });
          const translated = data?.data?.translations;
          if (Array.isArray(translated)) {
            uncached.forEach((text, index) => {
              translationCache.current.set(`${target}:${text}`, translated[index]);
            });
          }
        } catch {
          // Gracefully fallback to original text if offline or remote API fails
        }
      }

      return texts.map((text) => translationCache.current.get(`${target}:${text}`) || text);
    },
    [language]
  );

  const currentLanguageConfig = getLanguageConfig(language);
  const isRtl = isRtlLanguage(language);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        translateTexts,
        supportedLanguages: SUPPORTED_LANGUAGES.filter((l) => l.enabled),
        currentLanguageConfig,
        isRtl,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'en',
      setLanguage: () => {},
      t: (key, options = {}) => {
        if (!key) return '';
        const defaultText = typeof options === 'string' ? options : options.defaultValue;
        return defaultText !== undefined ? defaultText : key;
      },
      translateTexts: async (texts) => texts,
      supportedLanguages: SUPPORTED_LANGUAGES.filter((l) => l.enabled),
      currentLanguageConfig: SUPPORTED_LANGUAGES[0],
      isRtl: false,
    };
  }
  return ctx;
}
