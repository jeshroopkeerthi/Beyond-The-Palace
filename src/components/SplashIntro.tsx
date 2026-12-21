import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { CornerFlourish } from './HeritageOrnaments';

export function SplashIntro({ onDone }: { onDone: () => void }) {
  const prefersReduced = useReducedMotion();
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      onDone();
      return;
    }

    const exitTimer = window.setTimeout(() => setExiting(true), 1750);
    const doneTimer = window.setTimeout(() => onDone(), 2300);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone, prefersReduced]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onDone, 300);
  };

  if (prefersReduced) return null;

  return (
    <div
      role="status"
      aria-label="Opening Beyond the Palace postcard"
      className={`fixed inset-0 z-[2000] flex items-center justify-center bg-[#3B2416] p-5 transition-opacity duration-500 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ perspective: '1200px' }}
    >
      <motion.div
        initial={{ opacity: 0, rotateX: -28, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, rotateX: 0, scale: 1, y: 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="postcard-paper relative w-full max-w-lg border-2 border-[#B8893B] p-8 text-center shadow-lifted sm:p-11"
      >
        <CornerFlourish position="tl" className="absolute left-3 top-3" />
        <CornerFlourish position="tr" className="absolute right-3 top-3" />
        <CornerFlourish position="bl" className="absolute bottom-3 left-3" />
        <CornerFlourish position="br" className="absolute bottom-3 right-3" />

        {/* Small stamp-red postmark */}
        <div
          aria-hidden="true"
          className="mx-auto flex size-16 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#9E2B25] text-[#9E2B25] opacity-85 -rotate-6"
        >
          <span className="text-[8px] font-bold uppercase tracking-[0.18em]">Mysuru</span>
          <span className="font-hand text-base leading-none">Post</span>
        </div>

        <p className="mt-5 font-hand text-2xl text-[#9E2B25]">Dear Traveller...</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-[-0.02em] text-[#2A1A10] sm:text-5xl">
          Beyond the <span className="italic text-[#B8893B]">Palace</span>
        </h1>
        <p className="mt-3 text-sm italic text-[#5C4332]">
          Unfolding a journal of old streets, quiet workshops &amp; living stories.
        </p>

        <div className="mx-auto mt-6 h-[2px] w-36 overflow-hidden rounded-full bg-[#3B2416]/15">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.65, ease: [0.4, 0, 0.2, 1] }}
            style={{ transformOrigin: '0% 50%' }}
            className="h-full bg-[#9E2B25]"
          />
        </div>
      </motion.div>

      <button
        type="button"
        onClick={handleSkip}
        className="pressable absolute bottom-6 right-6 border border-[#F4EBD9]/35 bg-[#2A1A10]/60 px-4 py-2 font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F4EBD9] hover:bg-[#2A1A10]"
      >
        Skip postcard
      </button>
    </div>
  );
}
