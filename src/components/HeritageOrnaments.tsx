export function FloralMotifDivider({
  tone = 'dark',
  label,
}: {
  tone?: 'dark' | 'light';
  label?: string;
}) {
  const stroke = tone === 'dark' ? '#B8893B' : '#B8893B';
  const textClass = tone === 'dark' ? 'text-[#5C4332]' : 'text-[#F4EBD9]/75';

  return (
    <div className="my-8 flex items-center justify-center gap-4" aria-hidden="true">
      <span className="h-px flex-1 max-w-28 bg-gradient-to-r from-transparent to-[#B8893B]/60" />
      <div className="flex items-center gap-2.5">
        <svg viewBox="0 0 28 28" className="size-5 shrink-0" fill="none" stroke={stroke} strokeWidth="1.2">
          <path d="M14 3 C16.5 8 19.5 11.5 25 14 C19.5 16.5 16.5 20 14 25 C11.5 20 8.5 16.5 3 14 C8.5 11.5 11.5 8 14 3 Z" />
          <circle cx="14" cy="14" r="2.2" fill={stroke} fillOpacity="0.6" />
        </svg>
        {label && (
          <span className={`font-display text-[10px] font-semibold uppercase tracking-[0.26em] ${textClass}`}>
            {label}
          </span>
        )}
      </div>
      <span className="h-px flex-1 max-w-28 bg-gradient-to-l from-transparent to-[#B8893B]/60" />
    </div>
  );
}

export function PalaceArchBorder({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 26"
      className={`h-5 w-full ${className}`}
      fill="none"
      stroke="#B8893B"
      strokeWidth="1.2"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 24 L420 24" opacity="0.45" />
      <path d="M0 18 Q21 2 42 18 Q63 2 84 18 Q105 2 126 18 Q147 2 168 18 Q189 2 210 18 Q231 2 252 18 Q273 2 294 18 Q315 2 336 18 Q357 2 378 18 Q399 2 420 18" opacity="0.7" />
    </svg>
  );
}

export function CornerFlourish({
  position,
  className = '',
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
}) {
  const rotate =
    position === 'tl'
      ? ''
      : position === 'tr'
        ? 'rotate-90'
        : position === 'br'
          ? 'rotate-180'
          : '-rotate-90';

  return (
    <svg
      viewBox="0 0 36 36"
      className={`pointer-events-none size-7 text-[#B8893B]/70 ${rotate} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
    >
      <path d="M3 33 L3 8 Q3 3 8 3 L33 3" />
      <path d="M7 22 Q7 7 22 7" opacity="0.65" />
      <circle cx="8" cy="8" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function HandArrow({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 28"
      className={`pointer-events-none h-6 w-14 text-[#9E2B25] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 22 C18 6, 40 6, 58 14" />
      <path d="M51 7 L59 14 L50 19" />
    </svg>
  );
}
