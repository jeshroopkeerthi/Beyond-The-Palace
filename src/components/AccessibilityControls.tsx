import { Accessibility, Languages, LoaderCircle, Moon, Sun, Type, X } from 'lucide-react';
import { useState } from 'react';
import { type TextScale, useAccessibility } from '../context/AccessibilityContext';

const TEXT_SCALES: { value: TextScale; label: string }[] = [
  { value: 100, label: 'A' },
  { value: 115, label: 'A+' },
  { value: 130, label: 'A++' },
];

export function AccessibilityControls() {
  const [open, setOpen] = useState(false);
  const {
    afterSunset,
    textScale,
    language,
    translating,
    toggleAfterSunset,
    setTextScale,
    setLanguage,
  } = useAccessibility();

  return (
    <div
      translate="no"
      className="notranslate fixed bottom-24 left-4 z-[900] sm:bottom-6 sm:left-6"
    >
      {open && (
        <div
          role="dialog"
          aria-label="Accessibility settings"
          className="drawer-enter mb-3 w-64 rounded-2xl border border-[#B8893B]/60 bg-popover p-4 text-popover-foreground shadow-lifted"
        >
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <p className="font-display text-sm font-bold text-primary">
              Reading &amp; Access
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close accessibility menu"
              className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="size-3.5" />
            </button>
          </div>

          {/* Kannada / English Translation */}
          <div className="mt-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              <Languages className="size-3.5 text-[#B8893B]" /> Language / ಭಾಷೆ
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                aria-pressed={language === 'en'}
                onClick={() => setLanguage('en')}
                className={`squish-btn min-h-9 rounded-xl border text-xs font-bold ${
                  language === 'en'
                    ? 'border-[#B8893B] bg-[#3B2416] text-[#F4EBD9]'
                    : 'border-border bg-card text-foreground'
                }`}
              >
                English
              </button>
              <button
                type="button"
                aria-pressed={language === 'kn'}
                onClick={() => setLanguage('kn')}
                className={`squish-btn flex min-h-9 items-center justify-center gap-1 rounded-xl border text-xs font-bold ${
                  language === 'kn'
                    ? 'border-[#B8893B] bg-[#3B2416] text-[#F4EBD9]'
                    : 'border-border bg-card text-foreground'
                }`}
              >
                {translating && language === 'kn' && (
                  <LoaderCircle className="size-3 animate-spin" />
                )}
                ಕನ್ನಡ
              </button>
            </div>
            {language === 'kn' && (
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className="squish-btn mt-2 flex min-h-9 w-full items-center justify-center rounded-xl border border-[#9E2B25] bg-[#9E2B25] text-[11px] font-bold text-[#F4EBD9]"
              >
                Switch back to English
              </button>
            )}
          </div>

          {/* Text Size */}
          <div className="mt-3.5">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              <Type className="size-3.5 text-[#B8893B]" /> Text Size
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {TEXT_SCALES.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={textScale === opt.value}
                  aria-label={`Set text size to ${opt.value}%`}
                  onClick={() => setTextScale(opt.value)}
                  className={`squish-btn min-h-9 rounded-xl border text-xs font-bold ${
                    textScale === opt.value
                      ? 'border-[#B8893B] bg-[#3B2416] text-[#F4EBD9]'
                      : 'border-border bg-card text-foreground'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dark Mode — After Sunset */}
          <div className="mt-3.5 border-t border-border pt-3">
            <button
              type="button"
              aria-pressed={afterSunset}
              onClick={toggleAfterSunset}
              className={`squish-btn flex min-h-10 w-full items-center justify-between rounded-xl border px-3 text-xs font-bold ${
                afterSunset
                  ? 'border-[#B8893B] bg-[#211A16] text-[#F4EBD9]'
                  : 'border-border bg-card text-foreground'
              }`}
            >
              <span className="flex items-center gap-2">
                {afterSunset ? (
                  <Sun className="size-4 text-[#D4A859]" />
                ) : (
                  <Moon className="size-4 text-[#9E2B25]" />
                )}
                After Sunset
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#B8893B]">
                {afterSunset ? 'On' : 'Off'}
              </span>
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Open accessibility, Kannada translation, and After Sunset mode"
          className="squish-btn flex size-12 items-center justify-center rounded-full border-2 border-[#B8893B] bg-[#3B2416] text-[#F4EBD9] shadow-lifted"
          title="Accessibility · ಕನ್ನಡ · After Sunset"
        >
          {translating ? (
            <LoaderCircle className="size-5 animate-spin text-[#B8893B]" />
          ) : (
            <Accessibility className="size-5" />
          )}
        </button>

        {/* One-click return to English pill whenever Kannada is active */}
        {language === 'kn' && (
          <button
            type="button"
            onClick={() => setLanguage('en')}
            aria-label="Translate page back to English"
            className="squish-btn flex min-h-10 items-center gap-1.5 rounded-full border-2 border-[#B8893B] bg-[#9E2B25] px-3.5 text-xs font-bold text-[#F4EBD9] shadow-lifted"
          >
            <Languages className="size-3.5" />
            <span>English</span>
          </button>
        )}
      </div>
    </div>
  );
}
