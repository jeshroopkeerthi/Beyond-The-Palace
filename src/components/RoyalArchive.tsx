import { AnimatePresence, motion } from 'framer-motion';
import { Archive, MapPin, X } from 'lucide-react';
import { useState } from 'react';
import { CornerFlourish } from './HeritageOrnaments';
import { JournalPhoto } from './JournalPhoto';

interface ArchiveEntry {
  id: string;
  plate: string;
  title: string;
  era: string;
  coords: string;
  location: string;
  src: string;
  caption: string;
}

const ARCHIVE_ENTRIES: ArchiveEntry[] = [
  {
    id: 'plate-01',
    plate: 'Plate I',
    title: 'Amba Vilas Palace',
    era: 'Royal Residence · 1912',
    coords: '12.3052° N, 76.6552° E',
    location: 'Sayyaji Rao Road, Mysuru',
    src: '/images/mysuru-palace-vintage.jpg',
    caption: 'The Indo-Saracenic heart of old Mysuru from which craft quarters radiate outward.',
  },
  {
    id: 'plate-02',
    plate: 'Plate II',
    title: 'Devaraja Market Arcades',
    era: 'Heritage Bazaar · 1886',
    coords: '12.3106° N, 76.6528° E',
    location: 'Devaraja Mohalla, Mysuru',
    src: '/images/devaraja-market-vintage.jpg',
    caption: 'Morning jasmine garlands, vermilion pigments, and century-old spice stalls under timber eaves.',
  },
  {
    id: 'plate-03',
    plate: 'Plate III',
    title: 'Jaganmohan Royal Gallery',
    era: 'Art Museum · 1861',
    coords: '12.3065° N, 76.6500° E',
    location: 'Subbarayanakere, Mysuru',
    src: '/images/then-now-buildings.jpg',
    caption: 'Home to rare Mysuru gold-leaf paintings, musical instruments, and classical portraiture.',
  },
  {
    id: 'plate-04',
    plate: 'Plate IV',
    title: 'Mysuru Silk Loom Heritage',
    era: 'Living Craft · 1912',
    coords: '12.2882° N, 76.6476° E',
    location: 'Vidyaranyapuram, Mysuru',
    src: '/images/then-now-workshops.jpg',
    caption: 'Pure mulberry silk and zari thread woven along historic factory floors founded under the Wadiyars.',
  },
];

export function RoyalArchive() {
  const [selected, setSelected] = useState<ArchiveEntry | null>(null);

  return (
    <section className="relative border border-[#B8893B]/35 bg-[#1B140F] px-5 py-12 text-[#F4EBD9] shadow-lifted sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#B8893B]/25 pb-6">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-[#B8893B]">
              <Archive className="size-3.5" /> Museum Archive · Curated Collection
            </p>
            <h2 className="mt-2 font-display text-[42px] font-bold leading-none tracking-[-0.02em] sm:text-[62px]">
              THE <span className="italic text-[#B8893B]">ROYAL ARCHIVE</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm italic leading-6 text-[#F4EBD9]/75">
            Select any archival plate to inspect its full historical note and exact coordinates.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {ARCHIVE_ENTRIES.map((entry, idx) => (
            <motion.button
              key={entry.id}
              type="button"
              onClick={() => setSelected(entry)}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="squish-btn group text-left"
            >
              <div className="relative border border-[#B8893B]/40 bg-[#261C15] p-2.5">
                <JournalPhoto
                  src={entry.src}
                  alt={`${entry.title} archival photograph`}
                  placeholderLabel={entry.title}
                  fileHint={`public${entry.src}`}
                  locationLabel={entry.location}
                  className="aspect-[4/5] w-full"
                />
                <div className="pt-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B8893B]">
                    {entry.plate} · {entry.era}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#F4EBD9] group-hover:text-[#D4A859]">
                    {entry.title}
                  </h3>
                  <p className="numeric mt-1 flex items-center gap-1 text-[10px] text-[#C7B8A3]">
                    <MapPin className="size-3 text-[#B8893B]" /> {entry.coords}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Archival Plate Lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setSelected(null);
            }}
            className="fixed inset-0 z-[1300] flex items-center justify-center bg-[#120D0A]/85 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selected.title}
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-2xl border-2 border-[#B8893B] bg-[#221913] p-5 text-[#F4EBD9] shadow-lifted sm:p-7"
            >
              <CornerFlourish position="tl" className="absolute left-2 top-2" />
              <CornerFlourish position="br" className="absolute bottom-2 right-2" />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close archive plate"
                className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full border border-[#B8893B]/50 bg-[#17120F] text-[#F4EBD9]"
              >
                <X className="size-4" />
              </button>

              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B8893B]">
                {selected.plate} · {selected.era}
              </p>
              <h3 className="mt-1 font-display text-3xl font-bold">{selected.title}</h3>
              <p className="numeric mt-1 text-xs text-[#C7B8A3]">{selected.coords}</p>

              <JournalPhoto
                src={selected.src}
                alt={selected.title}
                placeholderLabel={selected.title}
                fileHint={`public${selected.src}`}
                locationLabel={selected.location}
                className="mt-4 aspect-[16/10] w-full"
                sepia={false}
              />

              <p className="mt-4 text-base leading-7 text-[#F4EBD9]/85">{selected.caption}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
