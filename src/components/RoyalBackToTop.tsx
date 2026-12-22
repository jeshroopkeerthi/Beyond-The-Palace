import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';

export function RoyalBackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 340);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      title="Return to top"
      className="squish-btn fixed bottom-24 right-4 z-[85] flex size-12 flex-col items-center justify-center rounded-full border-2 border-[#B8893B] bg-[#3B2416] text-[#B8893B] shadow-lifted sm:bottom-6 sm:right-6"
    >
      <svg
        viewBox="0 0 28 14"
        className="h-3 w-6 text-[#B8893B]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path d="M14 1 C11 4 9 7 9 11 L19 11 C19 7 17 4 14 1 Z" />
        <line x1="4" y1="11" x2="24" y2="11" />
      </svg>
      <ArrowUp className="-mt-0.5 size-3.5 text-[#F4EBD9]" />
    </button>
  );
}
