import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type TextScale = 100 | 115 | 130;
export type SiteLang = 'en' | 'kn';

interface AccessibilityContextValue {
  afterSunset: boolean;
  textScale: TextScale;
  language: SiteLang;
  toggleAfterSunset: () => void;
  setTextScale: (scale: TextScale) => void;
  setLanguage: (lang: SiteLang) => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

const STORAGE_THEME = 'btp-after-sunset';
const STORAGE_SCALE = 'btp-text-scale';
const STORAGE_LANG = 'btp-lang';

function setGoogleTranslateCookie(lang: SiteLang) {
  try {
    const val = lang === 'kn' ? '/en/kn' : '/en/en';
    document.cookie = `googtrans=${val}; path=/`;
    const host = window.location.hostname;
    if (host.includes('.')) {
      document.cookie = `googtrans=${val}; path=/; domain=.${host}`;
    }
  } catch {
    // Ignore cookie errors
  }
}

function triggerGoogleTranslate(lang: SiteLang) {
  setGoogleTranslateCookie(lang);
  const combo = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (combo) {
    combo.value = lang === 'kn' ? 'kn' : '';
    combo.dispatchEvent(new Event('change'));
    return true;
  }
  return false;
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

  // Initialize Google Translate element on demand for whole-page Kannada translation
  const loadTranslateScript = useCallback((targetLang: SiteLang) => {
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
        window.setTimeout(() => {
          triggerGoogleTranslate(targetLang);
        }, 350);
      }
    };

    const existing = document.getElementById('btp-google-translate-script');
    if (existing) {
      if (!triggerGoogleTranslate(targetLang)) {
        window.setTimeout(() => triggerGoogleTranslate(targetLang), 450);
      }
      return;
    }

    const script = document.createElement('script');
    script.id = 'btp-google-translate-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === 'kn' ? 'kn' : 'en';
    try {
      localStorage.setItem(STORAGE_LANG, language);
    } catch {
      // Ignore storage errors
    }
    if (language === 'kn') {
      loadTranslateScript('kn');
    } else if (document.getElementById('btp-google-translate-script')) {
      triggerGoogleTranslate('en');
    }
  }, [language, loadTranslateScript]);

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      afterSunset,
      textScale,
      language,
      toggleAfterSunset: () => setAfterSunset((v) => !v),
      setTextScale: (scale) => setTextScaleState(scale),
      setLanguage: (lang) => setLanguageState(lang),
    }),
    [afterSunset, textScale, language],
  );

  return (
    <AccessibilityContext.Provider value={value}>
      <div id="google_translate_element" className="hidden" aria-hidden="true" />
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used inside AccessibilityProvider');
  return ctx;
}
