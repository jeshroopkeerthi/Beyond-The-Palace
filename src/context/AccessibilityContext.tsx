import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export type TextScale = 100 | 115 | 130;
export type SiteLang = 'en' | 'kn';

interface AccessibilityContextValue {
  afterSunset: boolean;
  textScale: TextScale;
  language: SiteLang;
  translating: boolean;
  toggleAfterSunset: () => void;
  setTextScale: (scale: TextScale) => void;
  setLanguage: (lang: SiteLang) => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

const STORAGE_THEME = 'btp-after-sunset';
const STORAGE_SCALE = 'btp-text-scale';
const STORAGE_LANG = 'btp-lang';

function clearGoogleTranslateCookies() {
  try {
    const expiry = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0';
    const host = window.location.hostname;
    const hostParts = host.split('.');
    const paths = ['/', window.location.pathname];

    for (const path of paths) {
      document.cookie = `googtrans=; ${expiry}; path=${path}`;
      document.cookie = `googtrans=; ${expiry}; path=${path}; domain=${host}`;
      if (host.includes('.')) {
        document.cookie = `googtrans=; ${expiry}; path=${path}; domain=.${host}`;
      }
      if (hostParts.length > 2) {
        const parentDomain = hostParts.slice(-2).join('.');
        document.cookie = `googtrans=; ${expiry}; path=${path}; domain=${parentDomain}`;
        document.cookie = `googtrans=; ${expiry}; path=${path}; domain=.${parentDomain}`;
      }
    }
  } catch {
    // Ignore cookie errors
  }
}

function setKannadaCookie() {
  try {
    const host = window.location.hostname;
    document.cookie = 'googtrans=/en/kn; path=/';
    if (host.includes('.')) {
      document.cookie = `googtrans=/en/kn; path=/; domain=.${host}`;
    }
  } catch {
    // Ignore cookie errors
  }
}

function selectGoogleLanguage(langCode: string): boolean {
  const combo = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (!combo) return false;
  combo.value = langCode;
  combo.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement: new (
          options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean },
          elementId: string,
        ) => unknown;
      };
    };
    googleTranslateElementInit?: () => void;
  }
}

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [afterSunset, setAfterSunset] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME) === '1';
    } catch {
      return false;
    }
  });

  const [textScale, setTextScaleState] = useState<TextScale>(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_SCALE));
      return saved === 115 || saved === 130 ? saved : 100;
    } catch {
      return 100;
    }
  });

  const [language, setLanguageState] = useState<SiteLang>(() => {
    try {
      return localStorage.getItem(STORAGE_LANG) === 'kn' ? 'kn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [translating, setTranslating] = useState(false);
  const pollRef = useRef<number | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current !== null) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => () => stopPolling(), [stopPolling]);

  // Apply "After Sunset" dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (afterSunset) {
      root.classList.add('dark', 'after-sunset');
    } else {
      root.classList.remove('dark', 'after-sunset');
    }
    try {
      localStorage.setItem(STORAGE_THEME, afterSunset ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, [afterSunset]);

  // Apply root font size scaling cleanly
  useEffect(() => {
    document.documentElement.style.fontSize = `${textScale}%`;
    try {
      localStorage.setItem(STORAGE_SCALE, String(textScale));
    } catch {
      // Ignore storage errors
    }
  }, [textScale]);

  const applyKannadaTranslation = useCallback(() => {
    setKannadaCookie();
    setTranslating(true);
    stopPolling();

    const triggerWhenReady = () => {
      let attempts = 0;
      if (selectGoogleLanguage('kn')) {
        window.setTimeout(() => setTranslating(false), 600);
        return;
      }
      pollRef.current = window.setInterval(() => {
        attempts += 1;
        if (selectGoogleLanguage('kn') || attempts >= 25) {
          stopPolling();
          window.setTimeout(() => setTranslating(false), 400);
        }
      }, 200);
    };

    window.googleTranslateElementInit = () => {
      if (window.google?.translate?.TranslateElement) {
        const container = document.getElementById('google_translate_element');
        if (container && container.childElementCount === 0) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: 'en',
              includedLanguages: 'en,kn',
              autoDisplay: false,
            },
            'google_translate_element',
          );
        }
        triggerWhenReady();
      }
    };

    const existing = document.getElementById('btp-google-translate-script');
    if (existing) {
      triggerWhenReady();
      return;
    }

    const script = document.createElement('script');
    script.id = 'btp-google-translate-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    script.onerror = () => {
      stopPolling();
      setTranslating(false);
    };
    document.body.appendChild(script);
  }, [stopPolling]);

  // Run Kannada translation on initial mount if user previously picked Kannada
  useEffect(() => {
    document.documentElement.lang = language === 'kn' ? 'kn' : 'en';
    if (language === 'kn') {
      applyKannadaTranslation();
    } else {
      clearGoogleTranslateCookies();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLanguage = useCallback(
    (nextLang: SiteLang) => {
      stopPolling();
      try {
        localStorage.setItem(STORAGE_LANG, nextLang);
      } catch {
        // Ignore storage errors
      }
      document.documentElement.lang = nextLang === 'kn' ? 'kn' : 'en';

      if (nextLang === 'kn') {
        setLanguageState('kn');
        applyKannadaTranslation();
        return;
      }

      // Switching back to English: reliably clear all googtrans cookies and reload
      // if Google Translate modified the DOM so React returns to clean original English.
      setTranslating(false);
      setLanguageState('en');
      clearGoogleTranslateCookies();

      const isTranslatedDom =
        document.documentElement.classList.contains('translated-ltr') ||
        document.documentElement.classList.contains('translated-rtl') ||
        document.cookie.includes('googtrans=/en/kn') ||
        document.querySelector('font[style*="vertical-align"]') !== null;

      if (isTranslatedDom || document.getElementById('btp-google-translate-script')) {
        // Try restoring via Google's internal restore button first if present,
        // and always reload so React's original English text nodes are 100% restored.
        window.location.reload();
      }
    },
    [applyKannadaTranslation, stopPolling],
  );

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      afterSunset,
      textScale,
      language,
      translating,
      toggleAfterSunset: () => setAfterSunset((v) => !v),
      setTextScale: (scale) => setTextScaleState(scale),
      setLanguage,
    }),
    [afterSunset, textScale, language, translating, setLanguage],
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {/* Keep Google Translate container off-screen instead of display:none so the widget initializes reliably */}
      <div
        id="google_translate_element"
        aria-hidden="true"
        style={{ position: 'fixed', left: '-9999px', top: 0, width: 1, height: 1, overflow: 'hidden' }}
      />
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used inside AccessibilityProvider');
  return ctx;
}
