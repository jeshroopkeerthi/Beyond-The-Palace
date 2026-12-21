import { useEffect, useState } from 'react';

export function SplashIntro({ onDone }: { onDone: () => void }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 2400);

    const doneTimer = window.setTimeout(() => {
      onDone();
    }, 3000);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onDone, 350);
  };

  return (
    <div
      role="status"
      aria-label="Opening Beyond The Palace"
      className={`film-grain fixed inset-0 z-[2000] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#211A16] via-[#2B201A] to-[#713B32] px-6 text-[#F3EBDD] transition-all duration-500 ${
        exiting ? 'pointer-events-none -translate-y-3 opacity-0' : 'translate-y-0 opacity-100'
      }`}
      style={{ transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)' }}
    >
      {/* Ambient pulsing royal gold halo */}
      <div
        aria-hidden="true"
        className="splash-glow pointer-events-none absolute size-[340px] rounded-full bg-heritage/25 blur-3xl sm:size-[480px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute size-[520px] rounded-full border border-heritage/15 sm:size-[680px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute size-[380px] rounded-full border border-primary-foreground/10 sm:size-[500px]"
      />

      {/* Center animated title composition */}
      <div className="splash-drift relative z-10 flex flex-col items-center text-center">
        {/* Minimal Mysuru Palace dome emblem */}
        <svg
          viewBox="0 0 120 56"
          className="splash-rise-fast mb-4 h-12 w-24 text-heritage sm:h-14 sm:w-28"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M60 6 C54 12 49 18 49 25 L71 25 C71 18 66 12 60 6 Z" />
          <line x1="60" y1="2" x2="60" y2="6" />
          <path d="M36 22 C32 26 29 30 29 34 L43 34 C43 30 40 26 36 22 Z" />
          <path d="M84 22 C80 26 77 30 77 34 L91 34 C91 30 88 26 84 22 Z" />
          <path d="M16 50 L16 34 L104 34 L104 50" />
          <path d="M49 50 L49 41 A11 11 0 0 1 71 41 L71 50" />
          <line x1="8" y1="50" x2="112" y2="50" />
        </svg>

        <p
          className="splash-rise-fast text-[10px] font-bold uppercase tracking-[0.28em] text-[#C69C46] sm:text-[11px]"
          style={{ animationDelay: '100ms' }}
        >
          Mysuru • Heritage &amp; Makers
        </p>

        <h1 className="mt-4 font-display leading-[0.95] tracking-[-0.04em]">
          <span
            className="splash-rise-slow block text-[52px] font-bold text-[#F9F6F0] sm:text-[76px]"
            style={{ animationDelay: '200ms' }}
          >
            Beyond
          </span>
          <span
            className="splash-rise-slow mt-1 block text-[44px] font-semibold italic text-[#C69C46] sm:text-[64px]"
            style={{ animationDelay: '360ms' }}
          >
            The Palace
          </span>
        </h1>

        <span
          aria-hidden="true"
          className="splash-line-draw mt-5 block h-[2px] w-36 rounded-full bg-gradient-to-r from-transparent via-[#C69C46] to-transparent sm:w-48"
        />

        <p
          className="splash-rise-fast mt-4 max-w-xs text-xs font-medium tracking-[0.04em] text-white/90 sm:max-w-sm sm:text-sm"
          style={{ animationDelay: '580ms' }}
        >
          Where travelers meet the hands that shape Mysuru
        </p>
      </div>

      {/* Bottom progress hairline */}
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-primary-foreground/10">
        <div className="splash-progress h-full bg-gradient-to-r from-heritage/60 via-heritage to-primary-foreground/90" />
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="pressable absolute bottom-6 right-6 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-primary-foreground/85 backdrop-blur-sm transition-colors duration-200 hover:bg-primary-foreground/20"
      >
        Skip
      </button>
    </div>
  );
}
