import { Sparkles } from 'lucide-react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: `${4 + ((idx * 39) % 92)}%`,
  delay: `${(idx % 6) * 0.09}s`,
  x: `${((idx % 2 === 0 ? 1 : -1) * (18 + ((idx * 13) % 44)))}px`,
  color:
    idx % 4 === 0
      ? '#F5B942'
      : idx % 4 === 1
        ? '#5C1D24'
        : idx % 4 === 2
          ? '#245943'
          : '#D98A2B',
}));

export function PalaceProgress({
  completedCount,
  totalCount,
  palacesFilled,
}: {
  completedCount: number;
  totalCount: number;
  palacesFilled: number;
}) {
  const fillPercent =
    totalCount > 0 ? Math.min(100, Math.round((completedCount / totalCount) * 100)) : 0;
  // SVG height is 150, palace silhouette occupies roughly y=16..140 (height ~124)
  const liquidTopY = 140 - (fillPercent / 100) * 124;

  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const prevCompleteRef = useRef(false);

  useEffect(() => {
    const isComplete = fillPercent === 100 && totalCount > 0;
    if (isComplete && !prevCompleteRef.current) {
      setShowConfetti(true);
      setConfettiKey((k) => k + 1);
      const t = window.setTimeout(() => setShowConfetti(false), 2100);
      prevCompleteRef.current = isComplete;
      return () => window.clearTimeout(t);
    }
    prevCompleteRef.current = isComplete;
  }, [fillPercent, totalCount]);

  const replayCelebration = () => {
    setShowConfetti(true);
    setConfettiKey((k) => k + 1);
    window.setTimeout(() => setShowConfetti(false), 2100);
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-heritage/40 bg-card p-5 shadow-paper">
      {/* Celebration confetti burst */}
      {showConfetti && (
        <div
          key={confettiKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-44 overflow-hidden"
        >
          {CONFETTI_PIECES.map((p) => (
            <span
              key={p.id}
              className="confetti-piece"
              style={
                {
                  left: p.left,
                  backgroundColor: p.color,
                  animationDelay: p.delay,
                  '--confetti-x': p.x,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Top-right counter badge */}
      <div className="absolute right-4 top-4 z-10 flex items-center gap-1.5 rounded-full border border-heritage/50 bg-primary px-3 py-1.5 text-[10px] font-extrabold text-primary-foreground shadow-paper">
        <Sparkles className="size-3 text-heritage" />
        <span className="numeric">
          {palacesFilled} {palacesFilled === 1 ? 'Palace' : 'Palaces'} filled
        </span>
      </div>

      <div className="max-w-[65%]">
        <p className="section-kicker text-primary">Journey tracker</p>
        <h2 className="mt-1 font-display text-2xl font-semibold leading-tight">
          Fill the Mysuru Palace
        </h2>
        <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">
          Mark each trail stop as visited to pour royal gold into your palace.
        </p>
      </div>

      <div className="relative mx-auto mt-4 w-full max-w-[300px]">
        <svg
          viewBox="0 0 320 154"
          className="h-auto w-full drop-shadow-sm"
          role="img"
          aria-label={`Mysuru Palace filled ${fillPercent}% (${completedCount} of ${totalCount} stops visited)`}
        >
          <defs>
            {/* Mysuru Palace architectural silhouette clip path */}
            <clipPath id="mysuru-palace-clip">
              {/* Central grand onion dome */}
              <path d="M160 12 C152 20 144 30 144 40 L176 40 C176 30 168 20 160 12 Z" />
              {/* Central finial */}
              <rect x="158.5" y="5" width="3" height="9" rx="1.5" />
              {/* Central drum & upper tower */}
              <rect x="138" y="40" width="44" height="18" rx="2" />
              {/* Flanking mid domes */}
              <path d="M112 34 C106 40 100 47 100 54 L124 54 C124 47 118 40 112 34 Z" />
              <path d="M208 34 C202 40 196 47 196 54 L220 54 C220 47 214 40 208 34 Z" />
              <rect x="96" y="54" width="32" height="16" rx="2" />
              <rect x="192" y="54" width="32" height="16" rx="2" />
              {/* Outer corner chhatri towers */}
              <path d="M44 42 C38 48 32 54 32 61 L56 61 C56 54 50 48 44 42 Z" />
              <path d="M276 42 C270 48 264 54 264 61 L288 61 C288 54 282 48 276 42 Z" />
              <rect x="28" y="61" width="32" height="79" rx="2" />
              <rect x="260" y="61" width="32" height="79" rx="2" />
              {/* Main palatial body & sweeping wings */}
              <rect x="56" y="68" width="208" height="72" rx="3" />
              {/* Decorative rooftop parapet */}
              <rect x="128" y="56" width="64" height="14" rx="2" />
              {/* Base plinth */}
              <rect x="16" y="132" width="288" height="10" rx="3" />
            </clipPath>

            <linearGradient id="palace-liquid-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5B942" />
              <stop offset="52%" stopColor="#D98A2B" />
              <stop offset="100%" stopColor="#7B252E" />
            </linearGradient>

            <linearGradient id="palace-wave-front" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FBD36B" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#D98A2B" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FBD36B" stopOpacity="0.85" />
            </linearGradient>
          </defs>

          {/* Unfilled palace backdrop */}
          <g clipPath="url(#mysuru-palace-clip)">
            <rect x="0" y="0" width="320" height="154" fill="var(--background)" />
            <rect x="0" y="0" width="320" height="154" fill="var(--rosewood-soft)" />

            {/* Animated liquid fill group */}
            <g
              style={{
                transform: `translateY(${liquidTopY}px)`,
                transition: 'transform 750ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Back gentle wave */}
              <path
                d="M-40 4 Q 0 -6, 40 4 T 120 4 T 200 4 T 280 4 T 360 4 L 360 170 L -40 170 Z"
                fill="url(#palace-liquid-grad)"
                opacity="0.72"
              >
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  from="0 0"
                  to="-80 0"
                  dur="5.5s"
                  repeatCount="indefinite"
                />
              </path>
              {/* Front bright wave */}
              <path
                d="M-40 6 Q 0 14, 40 6 T 120 6 T 200 6 T 280 6 T 360 6 L 360 170 L -40 170 Z"
                fill="url(#palace-wave-front)"
              >
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  from="-80 0"
                  to="0 0"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </path>
              <rect x="0" y="10" width="320" height="165" fill="url(#palace-liquid-grad)" />
            </g>
          </g>

          {/* Architectural outline & delicate arches */}
          <g fill="none" stroke="#5C1D24" strokeWidth="2.2" strokeLinejoin="round">
            <path d="M160 12 C152 20 144 30 144 40 L176 40 C176 30 168 20 160 12 Z" />
            <line x1="160" y1="5" x2="160" y2="12" />
            <rect x="138" y="40" width="44" height="18" rx="1.5" />
            <path d="M112 34 C106 40 100 47 100 54 L124 54 C124 47 118 40 112 34 Z" />
            <path d="M208 34 C202 40 196 47 196 54 L220 54 C220 47 214 40 208 34 Z" />
            <rect x="96" y="54" width="32" height="14" />
            <rect x="192" y="54" width="32" height="14" />
            <path d="M44 42 C38 48 32 54 32 61 L56 61 C56 54 50 48 44 42 Z" />
            <path d="M276 42 C270 48 264 54 264 61 L288 61 C288 54 282 48 276 42 Z" />
            <path d="M28 140 L28 61 L60 61 L60 68 L260 68 L260 61 L292 61 L292 140 Z" />
            <rect x="16" y="132" width="288" height="10" rx="3" />
          </g>

          {/* Subtle royal arches along facade */}
          <g fill="none" stroke="#5C1D24" strokeWidth="1.4" opacity="0.55">
            {[74, 96, 118, 182, 204, 226].map((x) => (
              <path key={x} d={`M${x} 132 L${x} 108 A 9 9 0 0 1 ${x + 18} 108 L${x + 18} 132`} />
            ))}
            {/* Grand center arch */}
            <path d="M144 132 L144 102 A 16 16 0 0 1 176 102 L176 132" strokeWidth="2" />
            {/* Upper balcony windows */}
            {[76, 98, 120, 148, 172, 194, 216, 238].map((x) => (
              <rect key={`w-${x}`} x={x} y="76" width="10" height="14" rx="5" />
            ))}
          </g>
        </svg>

        <div className="numeric mt-2 flex items-center justify-between px-1 text-[11px] font-bold">
          <span className="text-primary">
            {completedCount} of {totalCount} {totalCount === 1 ? 'stop' : 'stops'} visited
          </span>
          <span className="text-live">{fillPercent}% filled</span>
        </div>

        <div className="mt-2 h-2 overflow-hidden rounded-full bg-background">
          <div
            className="h-full rounded-full bg-gradient-to-r from-heritage via-heritage to-primary transition-all duration-700"
            style={{ width: `${fillPercent}%` }}
          />
        </div>

        {fillPercent === 100 && totalCount > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-emerald-soft px-3.5 py-2.5">
            <p className="text-[11px] font-extrabold text-live">
              Royal trail complete! Your Mysuru Palace glows gold.
            </p>
            <button
              type="button"
              onClick={replayCelebration}
              className="pressable rounded-full bg-live px-2.5 py-1 text-[10px] font-bold text-live-foreground"
            >
              Celebrate again
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
