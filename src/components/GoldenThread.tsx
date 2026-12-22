import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

/**
 * Signature "Golden Thread" visual connecting website sections smoothly as the user scrolls.
 */
export function GoldenThread() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  if (prefersReduced) return null;

  return (
    <>
      {/* Top golden thread scroll line */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[3px] bg-[#3B2416]/15"
      >
        <motion.div
          style={{ scaleX: smooth, transformOrigin: '0% 50%' }}
          className="h-full bg-gradient-to-r from-[#9E2B25] via-[#B8893B] to-[#D4A859]"
        />
      </div>

      {/* Subtle vertical golden thread along left edge on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-16 left-2.5 top-24 z-[40] hidden w-[2px] overflow-hidden rounded-full bg-[#B8893B]/15 xl:block"
      >
        <motion.div
          style={{ scaleY: smooth, transformOrigin: '50% 0%' }}
          className="h-full w-full bg-gradient-to-b from-[#B8893B] via-[#D4A859] to-[#9E2B25]"
        />
      </div>
    </>
  );
}
