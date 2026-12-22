import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  LoaderCircle,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MysuruMap } from '../components/MysuruMap';
import { SpotCard } from '../components/SpotCard';
import { useAppState } from '../context/AppStateContext';
import { filterSpots, formatINR } from '../lib/format';
import type { SpotFilter } from '../types';

const FILTER_OPTIONS: { id: SpotFilter; label: string; liveDot?: boolean }[] = [
  { id: 'all', label: 'All Gems' },
  { id: 'top_rated', label: 'Top Rated' },
  { id: 'open', label: 'Open Right Now', liveDot: true },
  { id: 'gi', label: 'GI-Tagged Crafts' },
  { id: 'short', label: 'Under 2 Hours' },
  { id: 'eats', label: 'Hidden Eats' },
];

export function DiscoverView() {
  const {
    spots,
    selectedSpotId,
    setSelectedSpotId,
    openStory,
    getSpotRating,
    showQuietTrail,
    dataLoading,
    dataError,
    refreshData,
  } = useAppState();
  const [filter, setFilter] = useState<SpotFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showBudget, setShowBudget] = useState(false);
  const [maxBudget, setMaxBudget] = useState(10000);
  const [showAlert, setShowAlert] = useState(true);
  const carouselRef = useRef<HTMLDivElement>(null);
  const filterRowRef = useRef<HTMLDivElement>(null);

  const scrollContainer = (ref: React.RefObject<HTMLDivElement | null>, delta: number) => {
    ref.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const visibleSpots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = filterSpots(spots, filter).filter((s) => {
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.shortName.toLowerCase().includes(q) ||
        s.neighborhood.toLowerCase().includes(q) ||
        s.artisan.toLowerCase().includes(q) ||
        s.story.toLowerCase().includes(q) ||
        s.materials.some((m) => m.toLowerCase().includes(q));
      const minArtifact = s.artifactPriceMin ?? s.price;
      const matchesBudget = maxBudget >= 10000 || minArtifact <= maxBudget;
      return matchesQuery && matchesBudget;
    });
    return [...filtered].sort((a, b) => {
      const ra = getSpotRating(a.id);
      const rb = getSpotRating(b.id);
      if (rb.average !== ra.average) return rb.average - ra.average;
      return rb.count - ra.count;
    });
  }, [spots, filter, searchQuery, maxBudget, getSpotRating]);

  const topSuggestedSpots = useMemo(
    () =>
      [...spots]
        .sort((a, b) => {
          const ra = getSpotRating(a.id);
          const rb = getSpotRating(b.id);
          if (rb.average !== ra.average) return rb.average - ra.average;
          return rb.count - ra.count;
        })
        .slice(0, 3),
    [spots, getSpotRating],
  );
  const openGiCount = useMemo(
    () => spots.filter((s) => s.giTagged && s.status === 'open').length,
    [spots],
  );

  useEffect(() => {
    if (visibleSpots.length > 0 && !visibleSpots.some((s) => s.id === selectedSpotId)) {
      setSelectedSpotId(visibleSpots[0].id);
    }
  }, [selectedSpotId, setSelectedSpotId, visibleSpots]);

  useEffect(() => {
    const container = carouselRef.current;
    const card = container?.querySelector<HTMLElement>(`[data-spot-card="${selectedSpotId}"]`);
    if (!container || !card) return;
    const cRect = container.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    container.scrollTo({
      left:
        container.scrollLeft +
        cardRect.left -
        cRect.left -
        (container.clientWidth - card.clientWidth) / 2,
      behavior: 'smooth',
    });
  }, [selectedSpotId, filter]);

  return (
    <div className="mx-auto w-full max-w-md px-4 pt-5 lg:max-w-5xl">
      <section className="relative">
        <div className="section-kicker flex items-center gap-2 text-primary">
          <span className="h-px w-6 bg-heritage" /> A 2.5-day field guide
        </div>
        <h1 className="mt-3 max-w-sm font-display text-[38px] font-semibold leading-[1.03] tracking-[-0.04em] sm:text-[44px]">
          The palace is only the <span className="italic text-primary">beginning.</span>
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Where travelers meet the hands that shape Mysuru. Find open doors, real makers, and
          stories worth slowing down for.
        </p>
      </section>

      {dataError && (
        <div
          role="alert"
          className="mt-5 flex items-start justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive"
        >
          <span className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{dataError}</span>
          </span>
          <button
            type="button"
            onClick={() => void refreshData()}
            className="shrink-0 font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      {showAlert && openGiCount > 0 && (
        <aside
          className="fade-enter relative mt-5 overflow-hidden rounded-2xl bg-primary p-4 pr-10 text-primary-foreground shadow-paper"
          aria-label="Live crowd alert"
        >
          <div className="absolute -right-7 -top-10 size-28 rounded-full border border-primary-foreground/15" />
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
              <Users className="size-4 text-heritage" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold leading-5">
                Skip the palace queues and visit an open studio.
              </p>
              <p className="mt-1 text-[11px] leading-5 text-primary-foreground/75">
                {openGiCount} GI-tagged {openGiCount === 1 ? 'studio is' : 'studios are'} open for
                drop-in visits right now.
              </p>
              <button
                type="button"
                onClick={() => void showQuietTrail()}
                className="pressable mt-3 flex min-h-10 items-center gap-2 rounded-full bg-heritage px-4 text-[11px] font-extrabold text-heritage-foreground"
              >
                <Sparkles className="size-3.5" /> Show Quiet Trail <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAlert(false)}
            className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
            aria-label="Dismiss alert"
          >
            <X className="size-4" />
          </button>
        </aside>
      )}

      <div className="sticky top-[82px] z-30 -mx-4 mt-5 space-y-2.5 border-y border-border/60 bg-background/95 px-4 py-3 backdrop-blur-md">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search craft, area, artisan, or material…"
              className="min-h-11 w-full rounded-full border border-input bg-card pl-10 pr-9 text-xs font-medium placeholder:text-muted-foreground/80"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-1.5 top-1.5 flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-background"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            aria-pressed={showBudget}
            onClick={() => setShowBudget((v) => !v)}
            className={`pressable flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-bold ${
              showBudget || maxBudget < 10000
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground'
            }`}
          >
            <SlidersHorizontal className="size-3.5" />
            <span className="hidden sm:inline">Budget</span>
          </button>
        </div>

        {showBudget && (
          <div className="fade-enter rounded-2xl border border-border bg-card px-4 py-3">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-muted-foreground">Artifact / entry budget (up to)</span>
              <span className="numeric text-primary">
                {maxBudget >= 10000 ? 'Any price' : formatINR(maxBudget)}
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={10000}
              step={200}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="mt-2 w-full accent-primary"
              aria-label="Maximum artifact price budget"
            />
            <div className="numeric flex justify-between text-[9px] text-muted-foreground">
              <span>₹200</span>
              <span>₹5,000</span>
              <span>Any</span>
            </div>
          </div>
        )}

        <div className="relative flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollContainer(filterRowRef, -180)}
            aria-label="Scroll filters left"
            className="squish-btn flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary shadow-paper hover:border-[#B8893B]"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div
            ref={filterRowRef}
            className="hide-scrollbar flex flex-1 gap-2 overflow-x-auto"
            role="group"
            aria-label="Filter discoveries"
          >
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={filter === opt.id}
              onClick={() => setFilter(opt.id)}
              className={`pressable flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 px-4 text-[11px] font-bold transition-all duration-200 ${
                filter === opt.id
                  ? 'border-[#B8893B] bg-[#3B2416] text-[#F4EBD9] shadow-paper'
                  : 'border-[#D4C3A4] bg-[#F8F1E2] text-[#5C4332] hover:border-[#B8893B] hover:text-[#2A1A10]'
              }`}
            >
              {opt.liveDot && (
                <span
                  className={`size-2 rounded-full ${
                    filter === opt.id ? 'bg-[#B8893B]' : 'pulse-live bg-live'
                  }`}
                />
              )}
              {filter === opt.id && !opt.liveDot && (
                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#B8893B]" />
              )}
              {opt.label}
            </button>
          ))}
          </div>
          <button
            type="button"
            onClick={() => scrollContainer(filterRowRef, 180)}
            aria-label="Scroll filters right"
            className="squish-btn flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary shadow-paper hover:border-[#B8893B]"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-[28rem_minmax(0,1fr)] lg:gap-6">
        <div className="min-w-0">
          <div className="mt-5 lg:hidden">
            <MysuruMap visibleSpots={visibleSpots} />
          </div>

          <div className="mb-3 mt-6 flex items-end justify-between gap-2">
            <div>
              <p className="section-kicker">Crafted around you</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">Open doors nearby</h2>
            </div>
            <div className="flex items-center gap-2 pb-0.5">
              <span className="numeric text-[11px] font-bold text-muted-foreground">
                {visibleSpots.length} {visibleSpots.length === 1 ? 'gem' : 'gems'}
              </span>
              {visibleSpots.length > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => scrollContainer(carouselRef, -340)}
                    aria-label="Scroll studios left"
                    className="squish-btn flex size-8 items-center justify-center rounded-full border border-[#B8893B]/60 bg-card text-primary shadow-paper hover:bg-[#3B2416] hover:text-[#F4EBD9]"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollContainer(carouselRef, 340)}
                    aria-label="Scroll studios right"
                    className="squish-btn flex size-8 items-center justify-center rounded-full border border-[#B8893B]/60 bg-card text-primary shadow-paper hover:bg-[#3B2416] hover:text-[#F4EBD9]"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {dataLoading ? (
            <div className="flex min-h-48 items-center justify-center rounded-3xl border border-border bg-card">
              <LoaderCircle className="size-6 animate-spin text-primary" />
            </div>
          ) : visibleSpots.length === 0 ? (
            <div className="rounded-3xl border border-border bg-card p-6 text-center shadow-paper">
              <Store className="mx-auto size-8 text-heritage" />
              <h3 className="mt-3 font-display text-xl font-semibold">No studios listed yet</h3>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Add records to the <code className="rounded bg-background px-1">spots</code> table
                in Supabase, or publish a studio from the Artisan portal.
              </p>
            </div>
          ) : (
            <div
              ref={carouselRef}
              className="hide-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-5 pt-1"
            >
              {visibleSpots.map((spot) => (
                <SpotCard key={spot.id} spot={spot} />
              ))}
            </div>
          )}

          <div className="mt-4 flex gap-3 rounded-2xl border border-border bg-emerald-soft p-4">
            <HeartHandshake className="mt-0.5 size-5 shrink-0 text-live" aria-hidden="true" />
            <div>
              <h3 className="text-xs font-extrabold text-live">Your money stays with Mysuru.</h3>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                No 20–30% aggregator cut. Every booking connects you directly to the person
                hosting you.
              </p>
            </div>
          </div>

          {topSuggestedSpots.length > 0 && (
            <section className="mt-5 rounded-3xl border border-border bg-card p-4 shadow-paper">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="section-kicker text-primary">Recommended for you</p>
                  <h3 className="mt-0.5 font-display text-xl font-semibold">
                    Top rated by travelers
                  </h3>
                </div>
                <Star className="size-5 fill-heritage text-heritage" />
              </div>

              <div className="mt-3 space-y-2">
                {topSuggestedSpots.map((spot, idx) => {
                  const r = getSpotRating(spot.id);
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => openStory(spot.id)}
                      className="pressable flex w-full items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background p-3 text-left"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="numeric flex size-7 shrink-0 items-center justify-center rounded-full bg-ochre-soft text-xs font-extrabold text-primary">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold">{spot.shortName}</p>
                          <p className="truncate text-[10px] text-muted-foreground">
                            {spot.neighborhood} · {spot.artisan}
                          </p>
                        </div>
                      </div>
                      <span className="numeric flex shrink-0 items-center gap-1 rounded-full bg-ochre-soft px-2.5 py-1 text-[10px] font-extrabold text-primary">
                        <Star className="size-3 fill-heritage text-heritage" />
                        {r.count > 0 ? `${r.average} (${r.count})` : 'New'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <button
            type="button"
            onClick={() => setFilter('gi')}
            className="pressable mt-4 flex min-h-14 w-full items-center justify-between rounded-2xl border border-border bg-card px-4 text-left"
          >
            <span className="flex items-center gap-3">
              <BadgeCheck className="size-5 text-heritage" />
              <span>
                <span className="block text-xs font-bold">Look for the GI mark</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">
                  Origin verified. Craft traditions protected.
                </span>
              </span>
            </span>
            <ArrowRight className="size-4 text-primary" />
          </button>
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-[154px] mt-5">
            <MysuruMap visibleSpots={visibleSpots} />
            <p className="mt-3 text-center text-[11px] leading-5 text-muted-foreground">
              Select a pin to find its story card. Dotted ochre lines trace your current trail.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
