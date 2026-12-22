import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface ChapterDef {
  id: string;
  page: string;
  title: string;
}

export function ChapterIndicator({ chapters }: { chapters: ChapterDef[] }) {
  const [active, setActive] = useState<ChapterDef>(chapters[0]);

  useEffect(() => {
    const onScroll = () => {
      const marker = window.scrollY + window.innerHeight * 0.35;
      let current = chapters[0];
      for (const ch of chapters) {
        const el = document.getElementById(ch.id);
        if (el && el.offsetTop <= marker) {
          current = ch;
        }
      }
      setActive((prev) => (prev.id === current.id ? prev : current));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [chapters]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-5 top-20 z-[70] hidden items-center gap-2 rounded-full border border-[#B8893B]/45 bg-[#3B2416]/90 px-3.5 py-1.5 text-[#F4EBD9] shadow-paper backdrop-blur-sm lg:flex"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={active.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em]"
        >
          <span className="numeric text-[#B8893B]">{active.page}</span>
          <span className="h-3 w-px bg-[#B8893B]/50" />
          <span>{active.title}</span>
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
