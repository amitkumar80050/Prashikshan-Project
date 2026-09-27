import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { translate } from '../i18n/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(
    () => localStorage.getItem('prashikshan-language') || 'en'
  );

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
    localStorage.setItem('prashikshan-language', language);
  }, [language]);

  const setLanguage = useCallback((code) => {
    setLanguageState(code);
  }, []);

  const t = useCallback((key) => translate(key, language), [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
