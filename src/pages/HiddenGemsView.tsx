import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Dice5, MapPin, Newspaper, Plus, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { ImageReveal, MagneticButton, TiltGlareCard } from '../components/EditorialMotion';
import { FloralMotifDivider, PalaceArchBorder } from '../components/HeritageOrnaments';
import { HiddenMysuruMap } from '../components/HiddenMysuruMap';
import { JournalPhoto } from '../components/JournalPhoto';
import { useAppState } from '../context/AppStateContext';
import {
  CHRONICLE_DISPATCHES,
  HIDDEN_GEMS,
  type HiddenGemItem,
} from '../data/hiddenGems';

export function HiddenGemsView() {
  const { spots, openStory, toggleTrailStop, trailIds } = useAppState();
  const [randomGem, setRandomGem] = useState<HiddenGemItem | null>(null);

  const findSpotForGem = (gem: HiddenGemItem) =>
    spots.find(
      (s) =>
        s.shortName.toLowerCase().includes(gem.spotMatchName.toLowerCase()) ||
        s.name.toLowerCase().includes(gem.spotMatchName.toLowerCase()),
    );

  const handleOpenGem = (gem: HiddenGemItem) => {
    const matched = findSpotForGem(gem);
    if (matched) {
      openStory(matched.id);
    } else {
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${gem.lat},${gem.lng}`,
        '_blank',
        'noopener,noreferrer',
      );
    }
  };

  const handleRandomDiscovery = () => {
    const pool = randomGem
      ? HIDDEN_GEMS.filter((g) => g.id !== randomGem.id)
      : HIDDEN_GEMS;
    setRandomGem(pool[Math.floor(Math.random() * pool.length)]);
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-12 px-4 pt-6 lg:max-w-5xl">
      {/* Dark Heritage-Brown Editorial Opening */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden border border-[#B8893B]/45 bg-[#3B2416] px-6 py-9 text-[#F4EBD9] shadow-lifted sm:px-9 sm:py-12"
      >
        <p className="inline-flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.26em] text-[#B8893B]">
          <Sparkles className="size-3.5" /> Chapter 01 · Off the Map
        </p>
        <h1 className="mt-3 font-display text-[44px] font-bold leading-[0.96] tracking-[-0.02em] sm:text-[66px]">
          THE <span className="italic text-[#B8893B]">UNSEEN</span>
        </h1>
        <p className="mt-3 max-w-xl text-lg leading-7 text-[#F4EBD9]/85">
          Home galleries, stone carvers, doll museums, archival streets, and workshops rarely
          printed on conventional tourist maps.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <MagneticButton>
            <button
              type="button"
              onClick={handleRandomDiscovery}
              className="stamp-btn cursor-pointer"
            >
              <Dice5 className="size-4" /> Random Discovery
            </button>
          </MagneticButton>
          <span className="font-hand text-2xl text-[#B8893B]">
            {HIDDEN_GEMS.length} living stories waiting
          </span>
        </div>
      </motion.section>

      {/* Random Discovery Reveal Card */}
      <AnimatePresence mode="wait">
        {randomGem && (
          <motion.div
            key={randomGem.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <TiltGlareCard maxTilt={4}>
              <div className="relative border-2 border-[#B8893B] bg-[#F8F1E2] p-6 shadow-lifted">
                <button
                  type="button"
                  onClick={() => setRandomGem(null)}
                  aria-label="Close random discovery"
                  className="pressable absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-[#EFE3CC] text-[#2A1A10]"
                >
                  <X className="size-4" />
                </button>
                <p className="font-hand text-xl text-[#9E2B25]">A surprise postcard for you...</p>
                <h2 className="mt-1 font-display text-3xl font-bold text-[#2A1A10]">
                  {randomGem.name}
                </h2>
                <p className="mt-2 text-base leading-6 text-[#5C4332]">{randomGem.story}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenGem(randomGem)}
                    className="squish-btn inline-flex min-h-10 items-center gap-1.5 bg-[#3B2416] px-5 font-display text-xs font-bold uppercase tracking-[0.14em] text-[#F4EBD9]"
                  >
                    Explore &amp; QR <ArrowRight className="size-3.5 text-[#B8893B]" />
                  </button>
                  <button
                    type="button"
                    onClick={handleRandomDiscovery}
                    className="squish-btn inline-flex min-h-10 items-center gap-1.5 border border-[#B8893B] px-4 font-display text-xs font-bold uppercase tracking-[0.14em] text-[#2A1A10]"
                  >
                    <Dice5 className="size-3.5" /> Another place
                  </button>
                </div>
              </div>
            </TiltGlareCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Hidden Mysuru Map */}
      <HiddenMysuruMap onOpenGem={handleOpenGem} />

      <FloralMotifDivider label="THE MAKERS" />

      {/* Asymmetric Magazine Layouts — No identical card grids */}
      <section className="space-y-12">
        {HIDDEN_GEMS.map((gem, idx) => {
          const matched = findSpotForGem(gem);
          const inTrail = matched ? trailIds.includes(matched.id) : false;
          const reverse = idx % 2 === 1;
          const aspectClass =
            idx % 3 === 0
              ? 'aspect-[16/10]'
              : idx % 3 === 1
                ? 'aspect-[4/3]'
                : 'aspect-[5/4]';

          return (
            <ImageReveal
              key={gem.id}
              delay={0.05}
              className="grid items-center gap-6 border-b border-[#3B2416]/15 pb-10 lg:grid-cols-12 lg:gap-10"
            >
              <div className={`relative lg:col-span-7 ${reverse ? 'lg:order-2' : ''}`}>
                <JournalPhoto
                  src={gem.imageUrl}
                  alt={`${gem.name} in ${gem.neighborhood}, Mysuru`}
                  placeholderLabel={gem.name}
                  fileHint={`public${gem.imageUrl}`}
                  locationLabel={`${gem.name} · ${gem.neighborhood}`}
                  className={`${aspectClass} w-full`}
                />
                {gem.notOnTouristMap && (
                  <span className="absolute -bottom-3 right-4 bg-[#9E2B25] px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.18em] text-[#F4EBD9] shadow-paper">
                    Not on the Tourist Map
                  </span>
                )}
              </div>

              <div className={`lg:col-span-5 ${reverse ? 'lg:order-1' : ''}`}>
                <p className="font-display text-sm font-semibold tracking-[0.26em] text-[#9E2B25]">
                  {String(idx + 1).padStart(2, '0')} · {gem.craftType}
                </p>
                <h3 className="mt-2 font-display text-3xl font-bold leading-tight text-[#2A1A10] sm:text-4xl">
                  {gem.name}
                </h3>
                <p className="mt-2 flex items-center gap-1.5 text-sm italic text-[#5C4332]">
                  <MapPin className="size-3.5 text-[#9E2B25]" /> {gem.neighborhood}
                </p>
                <p className="numeric mt-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#9E2B25]/85">
                  {gem.lat.toFixed(4)}° N, {gem.lng.toFixed(4)}° E
                </p>
                <p className="mt-3 text-base font-semibold text-[#3B2416]">
                  Feature: {gem.feature}
                </p>
                <p className="mt-2 text-base leading-7 text-[#5C4332]">{gem.story}</p>
                <p className="mt-3 font-hand text-xl text-[#9E2B25]">{gem.residentNote}</p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <MagneticButton>
                    <button
                      type="button"
                      onClick={() => handleOpenGem(gem)}
                      className="inline-flex min-h-10 items-center gap-2 bg-[#3B2416] px-5 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#F4EBD9] hover:bg-[#2A1A10]"
                    >
                      Story &amp; QR <ArrowRight className="size-3.5 text-[#B8893B]" />
                    </button>
                  </MagneticButton>
                  {matched && (
                    <button
                      type="button"
                      onClick={() => void toggleTrailStop(matched.id)}
                      className={`inline-flex min-h-10 items-center gap-1.5 border px-4 font-display text-xs font-bold uppercase tracking-[0.12em] ${
                        inTrail
                          ? 'border-[#3B5336] bg-[#3B5336] text-[#F4EBD9]'
                          : 'border-[#B8893B] bg-[#F8F1E2] text-[#2A1A10]'
                      }`}
                    >
                      <Plus className={`size-3.5 transition-transform ${inTrail ? 'rotate-45' : ''}`} />
                      {inTrail ? 'In Trail' : 'Add to Trail'}
                    </button>
                  )}
                </div>
              </div>
            </ImageReveal>
          );
        })}
      </section>

      <PalaceArchBorder />

      {/* THE STORIES — Vintage Newspaper Mysuru Chronicle */}
      <ImageReveal className="border border-[#3B2416]/30 bg-[#F8F1E2] p-6 shadow-paper sm:p-8">
        <div className="chronicle-rule py-4 text-center">
          <p className="flex items-center justify-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.26em] text-[#9E2B25]">
            <Newspaper className="size-3.5" /> Issue 01 · Heritage Desk
          </p>
          <h2 className="mt-1 font-display text-[40px] font-bold leading-none tracking-[-0.02em] text-[#2A1A10] sm:text-[56px]">
            THE STORIES
          </h2>
          <p className="mt-2 font-hand text-2xl text-[#5C4332]">
            The Mysuru Chronicle — notes from quiet lanes &amp; old courtyards
          </p>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3 md:divide-x md:divide-[#3B2416]/20">
          {CHRONICLE_DISPATCHES.map((item) => (
            <article key={item.issue} className="md:px-5 md:first:pl-0 md:last:pr-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B8893B]">
                {item.issue} · {item.date}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold leading-7 text-[#2A1A10]">
                {item.headline}
              </h3>
              <p className="mt-2 text-base leading-6 text-[#5C4332]">{item.excerpt}</p>
            </article>
          ))}
        </div>
      </ImageReveal>
    </div>
  );
}
