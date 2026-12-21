import { motion } from 'framer-motion';
import { History, MoveHorizontal, Quote } from 'lucide-react';
import { useState } from 'react';
import { THEN_NOW_SCENES } from '../data/hiddenGems';

export function ThenVsNowSlider() {
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [position, setPosition] = useState(50);

  const scene = THEN_NOW_SCENES[activeSceneIdx];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
      className="overflow-hidden rounded-[28px] border border-[#D9CCB4] bg-[#EDE3D1] p-5 shadow-paper sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="section-kicker flex items-center gap-1.5 text-[#713B32]">
            <History className="size-3.5" /> Archive Comparison
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold leading-tight text-[#211A16]">
            Then <span className="italic text-[#B58B50]">vs</span> Now — Mysuru
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#5C4E43]">
            Drag the golden slider to compare archival Mysuru with the living city today.
          </p>
        </div>
      </div>

      {/* Scene selector pills */}
      <div className="hide-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {THEN_NOW_SCENES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveSceneIdx(idx);
              setPosition(50);
            }}
            className={`pressable shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-bold transition-colors ${
              idx === activeSceneIdx
                ? 'border-[#211A16] bg-[#211A16] text-[#F3EBDD]'
                : 'border-[#D2C3A8] bg-[#F8F2E7] text-[#5C4E43] hover:border-[#B58B50]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Interactive split slider frame */}
      <div className="relative mt-4 h-64 w-full select-none overflow-hidden rounded-2xl border border-[#211A16]/15 bg-[#211A16] sm:h-80">
        {/* Present-day base layer (right) */}
        <img
          src={scene.imageUrl}
          alt={`${scene.title} — ${scene.eraAfter}`}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#333D32]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#F3EBDD] backdrop-blur-sm">
          {scene.eraAfter}
        </span>

        {/* Archival "Then" clipped layer (left) */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={scene.imageUrl}
            alt={`${scene.title} — ${scene.eraBefore}`}
            className="h-full w-full object-cover sepia contrast-110 brightness-90 saturate-75"
          />
          <div className="absolute inset-0 bg-[#211A16]/20 mix-blend-multiply" />
          <span className="absolute left-3 top-3 rounded-full bg-[#211A16]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#B58B50] backdrop-blur-sm">
            {scene.eraBefore}
          </span>
        </div>

        {/* Vertical divider handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#B58B50] shadow-lifted"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#B58B50] bg-[#211A16] text-[#F3EBDD] shadow-lifted">
            <MoveHorizontal className="size-4" />
          </div>
        </div>

        {/* Accessible drag input covering the whole frame */}
        <input
          type="range"
          min={5}
          max={95}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Drag to compare old and present-day Mysuru"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      {/* Captions & local memory */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#D9CCB4] bg-[#F8F2E7] p-3.5">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#713B32]">
            Then · {scene.eraBefore}
          </p>
          <p className="mt-1 text-xs leading-5 text-[#211A16]">{scene.beforeCaption}</p>
        </div>
        <div className="rounded-2xl border border-[#D9CCB4] bg-[#F8F2E7] p-3.5">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#333D32]">
            Now · {scene.eraAfter}
          </p>
          <p className="mt-1 text-xs leading-5 text-[#211A16]">{scene.afterCaption}</p>
        </div>
      </div>

      <blockquote className="mt-3 flex items-start gap-2.5 rounded-2xl border-l-4 border-[#B58B50] bg-[#211A16] px-4 py-3 text-[#F3EBDD]">
        <Quote className="mt-0.5 size-4 shrink-0 text-[#B58B50]" />
        <div>
          <p className="font-display text-sm italic leading-5">{scene.memoryQuote}</p>
          <footer className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B58B50]">
            — {scene.memoryAuthor}
          </footer>
        </div>
      </blockquote>
    </motion.section>
  );
}
