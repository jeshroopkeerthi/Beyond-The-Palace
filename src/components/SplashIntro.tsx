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

        {/* Animated Mysuru-inspired palace emblem */}
        <svg
          viewBox="0 0 120 62"
          className="mx-auto mb-3 h-14 w-28 text-[#B8893B]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <motion.path
            d="M60 6 C53 14 47 22 47 30 L73 30 C73 22 67 14 60 6 Z"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.line
            x1="60"
            y1="2"
            x2="60"
            y2="6"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          />
          <motion.path
            d="M32 25 C28 30 24 35 24 40 L40 40 C40 35 36 30 32 25 Z"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
          />
          <motion.path
            d="M88 25 C84 30 80 35 80 40 L96 40 C96 35 92 30 88 25 Z"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
          />
          <motion.path
            d="M12 56 L12 40 L108 40 L108 56"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.85, delay: 0.35 }}
          />
          <motion.path
            d="M47 56 L47 47 A13 13 0 0 1 73 47 L73 56"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.7, delay: 0.45 }}
          />
          <motion.line
            x1="4"
            y1="56"
            x2="116"
            y2="56"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          />
        </svg>

        <p className="mt-2 font-hand text-2xl text-[#9E2B25]">Dear Traveller...</p>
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
