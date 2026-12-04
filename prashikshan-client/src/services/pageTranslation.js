/**
 * PRASHIKSHAN — Free Full-Page DOM Translation Engine
 * 
 * Translates 100% of the website (headings, paragraphs, dynamic courses,
 * study materials, cards, and forms) in real-time for all major Indian languages.
 * Connects directly to the user's custom LanguageSwitcher without displaying
 * third-party toolbars or popups.
 */

const GOOG_COOKIE = 'googtrans';

/**
 * Checks if running in a valid browser environment
 */
const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';

/**
 * Normalizes target language code for Google Translate
 */
function normalizeLangCode(code) {
  if (!code || code === 'en-XA' || code === 'en') {
    return 'en';
  }
  return code.toLowerCase();
}

/**
 * Sets the googtrans cookie across root path and domain
 */
function setGoogTransCookie(targetLang) {
  if (!isBrowser()) return;

  const path = '/';
  const domain = window.location.hostname;
  const cookieValue = `/en/${targetLang}`;

  // Local/path cookie
  document.cookie = `${GOOG_COOKIE}=${cookieValue}; path=${path};`;

  // Hostname cookie if not localhost
  if (domain && domain !== 'localhost') {
    document.cookie = `${GOOG_COOKIE}=${cookieValue}; path=${path}; domain=.${domain};`;
  }
}

/**
 * Clears the googtrans cookie to restore English
 */
export function clearGoogTransCookie() {
  if (!isBrowser()) return;

  const path = '/';
  const domain = window.location.hostname;
  const expired = 'Thu, 01 Jan 1970 00:00:00 UTC';

  document.cookie = `${GOOG_COOKIE}=; expires=${expired}; path=${path};`;
  document.cookie = `${GOOG_COOKIE}=/en/en; path=${path};`;

  if (domain && domain !== 'localhost') {
    document.cookie = `${GOOG_COOKIE}=; expires=${expired}; path=${path}; domain=.${domain};`;
    document.cookie = `${GOOG_COOKIE}=; expires=${expired}; path=${path}; domain=${domain};`;
    document.cookie = `${GOOG_COOKIE}=/en/en; path=${path}; domain=.${domain};`;
  }
}

/**
 * Dispatches change to Google Translate combo selector
 */
function dispatchComboChange(targetLang) {
  if (!isBrowser()) return false;

  const combo = document.querySelector('.goog-te-combo');
  if (!combo) return false;

  if (targetLang === 'en') {
    combo.value = '';
    combo.dispatchEvent(new Event('change', { bubbles: true }));
    
    // Check if restore button exists in Google Translate iframe
    try {
      const bannerIframe = document.querySelector('iframe.goog-te-banner-frame');
      if (bannerIframe && bannerIframe.contentDocument) {
        const finishBtn = bannerIframe.contentDocument.getElementById(':1.restore');
        if (finishBtn) finishBtn.click();
      }
    } catch {
      // Cross-origin safe ignore
    }
  } else {
    combo.value = targetLang;
    combo.dispatchEvent(new Event('change', { bubbles: true }));
  }

  return true;
}

/**
 * Triggers full-page translation for the given language code
 * @param {string} langCode - Language code ('hi', 'bn', 'mr', 'ta', 'te', 'gu', 'kn', 'ml', 'pa', 'or', 'as', 'ur', 'en')
 */
export function applyFullPageTranslation(langCode) {
  if (!isBrowser()) return;

  const target = normalizeLangCode(langCode);

  if (target === 'en') {
    clearGoogTransCookie();
  } else {
    setGoogTransCookie(target);
  }

  // Attempt immediate change on the select element
  const dispatched = dispatchComboChange(target);

  // If not yet available (script initializing), retry with exponential backoff
  if (!dispatched) {
    const intervals = [100, 300, 700, 1500, 3000];
    intervals.forEach((delay) => {
      setTimeout(() => {
        dispatchComboChange(target);
      }, delay);
    });
  }
}

/**
 * Initializes the Google Translate element script if not already present
 */
export function initPageTranslator() {
  if (!isBrowser()) return;

  // 1. Ensure translation container exists
  if (!document.getElementById('google_translate_element')) {
    const el = document.createElement('div');
    el.id = 'google_translate_element';
    el.style.display = 'none';
    document.body.appendChild(el);
  }

  // 2. Define callback
  window.googleTranslateElementInit = function () {
    if (window.google && window.google.translate) {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: 'en,hi,bn,mr,ta,te,gu,kn,ml,pa,or,as,ur',
          autoDisplay: false,
        },
        'google_translate_element'
      );

      // Re-apply saved language once ready
      const savedLang = localStorage.getItem('prashikshan-language') || 'en';
      if (savedLang && savedLang !== 'en') {
        setTimeout(() => {
          applyFullPageTranslation(savedLang);
        }, 300);
      }
    }
  };

  // 3. Inject script if missing
  const existingScript = document.querySelector('script[src*="translate.google.com/translate_a/element.js"]');
  if (!existingScript) {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }
}
