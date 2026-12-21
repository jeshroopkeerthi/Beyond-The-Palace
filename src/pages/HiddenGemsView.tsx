import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Dice5,
  MapPin,
  Newspaper,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { HiddenMysuruMap } from '../components/HiddenMysuruMap';
import { ThenVsNowSlider } from '../components/ThenVsNowSlider';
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
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setRandomGem(pick);
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-8 px-4 pt-5 lg:max-w-5xl">
      {/* Editorial Hero */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        className="relative overflow-hidden rounded-[30px] border border-[#D9CCB4] bg-gradient-to-br from-[#211A16] via-[#2F231C] to-[#333D32] px-6 py-8 text-[#F3EBDD] shadow-lifted sm:px-8 sm:py-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full border border-[#B58B50]/25"
        />
        <p className="section-kicker flex items-center gap-2 text-[#B58B50]">
          <Sparkles className="size-3.5" /> Quiet Corners · Living Stories
        </p>
        <h1 className="mt-3 max-w-xl font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[50px]">
          Hidden Mysuru, <span className="italic text-[#B58B50]">unhurried.</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#F3EBDD]/80">
          Home galleries, stone carvers, doll museums, archival streets, and workshops rarely
          printed on conventional tourist maps.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRandomDiscovery}
            className="magnetic-btn inline-flex min-h-11 items-center gap-2 rounded-full bg-[#B58B50] px-5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#211A16] shadow-paper"
          >
            <Dice5 className="size-4" /> Random Discovery
          </button>
          <span className="text-[11px] font-semibold text-[#F3EBDD]/70">
            {HIDDEN_GEMS.length} curated stories · Real locations
          </span>
        </div>
      </motion.section>

      {/* Random Discovery Reveal Card */}
      <AnimatePresence mode="wait">
        {randomGem && (
          <motion.div
            key={randomGem.id}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            className="relative overflow-hidden rounded-3xl border-2 border-[#B58B50] bg-[#F8F2E7] p-5 shadow-lifted"
          >
            <button
              type="button"
              onClick={() => setRandomGem(null)}
              aria-label="Close random discovery"
              className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-[#EDE3D1] text-[#211A16]"
            >
              <X className="size-4" />
            </button>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#713B32]">
              ✦ Today’s Surprise Discovery
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#211A16]">
              {randomGem.name}
            </h2>
            <p className="mt-1.5 text-xs leading-5 text-[#5C4E43]">{randomGem.story}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleOpenGem(randomGem)}
                className="magnetic-btn inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#211A16] px-4 text-[11px] font-bold text-[#F3EBDD]"
              >
                Explore story &amp; QR <ArrowRight className="size-3.5 text-[#B58B50]" />
              </button>
              <button
                type="button"
                onClick={handleRandomDiscovery}
                className="magnetic-btn inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#B58B50] px-4 text-[11px] font-bold text-[#211A16]"
              >
                <Dice5 className="size-3.5" /> Another surprise
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Hidden Mysuru Map */}
      <HiddenMysuruMap onOpenGem={handleOpenGem} />

      <div className="ornament-divider" aria-hidden="true">
        <span className="font-display text-xs uppercase tracking-[0.24em]">✦ Field Notes ✦</span>
      </div>

      {/* Editorial Hidden Gem Cards */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-2">
          <div>
            <p className="section-kicker text-[#713B32]">Curated Starting Points</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#211A16]">
              Real Mysuru Gems
            </h2>
          </div>
          <span className="numeric text-xs font-bold text-[#5C4E43]">
            {HIDDEN_GEMS.length} stories
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {HIDDEN_GEMS.map((gem, idx) => {
            const matched = findSpotForGem(gem);
            const inTrail = matched ? trailIds.includes(matched.id) : false;

            return (
              <motion.article
                key={gem.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: (idx % 3) * 0.08,
                  ease: [0.4, 0, 0.2, 1],
                }}
                className="card-interactive group flex flex-col overflow-hidden rounded-[26px] border border-[#D9CCB4] bg-[#F8F2E7] shadow-paper"
              >
                <div
                  className={`relative h-52 overflow-hidden bg-gradient-to-br ${gem.fallbackGradient}`}
                >
                  <img
                    src={gem.imageUrl}
                    alt={gem.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#211A16]/70 via-transparent to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#F3EBDD] ${
                        gem.category === 'artisan' ? 'bg-[#713B32]/90' : 'bg-[#333D32]/90'
                      }`}
                    >
                      {gem.category === 'artisan' ? 'Artisan' : 'Hidden Place'}
                    </span>
                    {gem.notOnTouristMap && (
                      <span className="rounded-full bg-[#B58B50] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#211A16]">
                        Off Map
                      </span>
                    )}
                  </div>
                  <p className="absolute bottom-3 left-3 flex items-center gap-1 text-[10px] font-bold text-[#F3EBDD]">
                    <MapPin className="size-3 text-[#B58B50]" /> {gem.neighborhood}
                  </p>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#B58B50]">
                    {gem.craftType}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold leading-7 text-[#211A16]">
                    {gem.name}
                  </h3>
                  <p className="mt-2 text-xs font-bold text-[#713B32]">Feature: {gem.feature}</p>
                  <p className="mt-1.5 flex-1 text-xs leading-5 text-[#5C4E43]">{gem.story}</p>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#D9CCB4] pt-4">
                    <button
                      type="button"
                      onClick={() => handleOpenGem(gem)}
                      className="magnetic-btn flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#211A16] px-4 text-[11px] font-bold text-[#F3EBDD]"
                    >
                      Discover <ArrowRight className="size-3.5 text-[#B58B50]" />
                    </button>
                    {matched && (
                      <button
                        type="button"
                        onClick={() => void toggleTrailStop(matched.id)}
                        className={`magnetic-btn flex size-10 shrink-0 items-center justify-center rounded-full border ${
                          inTrail
                            ? 'border-[#333D32] bg-[#333D32] text-[#F3EBDD]'
                            : 'border-[#B58B50] bg-transparent text-[#211A16]'
                        }`}
                        aria-label={inTrail ? 'Remove from trail' : 'Add to trail'}
                      >
                        <Plus className={`size-4 transition-transform ${inTrail ? 'rotate-45' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Then vs Now Visual Slider */}
      <ThenVsNowSlider />

      {/* Vintage Newspaper-Inspired Mysuru Chronicle */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
        className="rounded-[28px] border border-[#211A16]/25 bg-[#F8F2E7] p-6 shadow-paper"
      >
        <div className="chronicle-rule py-3 text-center">
          <p className="flex items-center justify-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.26em] text-[#713B32]">
            <Newspaper className="size-3.5" /> Est. Heritage Edition
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-[-0.02em] text-[#211A16] sm:text-4xl">
            The Mysuru Chronicle
          </h2>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5C4E43]">
            Dispatches from craft lanes, old galleries &amp; quiet courtyards
          </p>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-3 md:divide-x md:divide-[#211A16]/15">
          {CHRONICLE_DISPATCHES.map((item) => (
            <article key={item.issue} className="md:px-4 md:first:pl-0 md:last:pr-0">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#B58B50]">
                {item.issue} · {item.date}
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold leading-6 text-[#211A16]">
                {item.headline}
              </h3>
              <p className="mt-2 text-xs leading-6 text-[#5C4E43]">{item.excerpt}</p>
            </article>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
