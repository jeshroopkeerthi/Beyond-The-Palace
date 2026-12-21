import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Footprints,
  Landmark,
  MapPin,
  Plus,
  Sparkles,
  Sun,
  TramFront,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CraftArt } from '../components/CraftArt';
import { HeritageBadges } from '../components/HeritageBadges';
import { PalaceProgress } from '../components/PalaceProgress';
import { TripPlannerChatbot } from '../components/TripPlannerChatbot';
import { useAppState } from '../context/AppStateContext';
import { useAuth } from '../context/AuthContext';
import { formatClockMinutes, formatINR, formatStatus } from '../lib/format';
import type { Spot } from '../types';

const HERITAGE_TRIP_PLANS = [
  {
    id: 'morning-royal',
    title: 'Morning Royal & Artisan Loop',
    duration: '3.5 hours · Best 8:30 AM – 12:00 PM',
    icon: Sun,
    summary:
      'Beat the palace crowds by starting at heritage stepwells and early-morning tiffin, then stepping into GI-tagged craft studios while doors are quiet.',
    stops: ['Early tiffin & filter coffee', 'Heritage stepwell / old quarter walk', '1–2 GI-tagged studios', 'Mysuru Palace before peak heat'],
  },
  {
    id: 'full-heritage',
    title: 'Full-Day Living Heritage Circuit',
    duration: '1 full day · Best 9:00 AM – 7:30 PM',
    icon: Landmark,
    summary:
      'Combine the most historic neighborhoods in one clockwise route to cut down cross-town e-auto hops and spend more time with makers.',
    stops: ['Old town craft lane (Ganjifa / inlay)', 'Local culinary heritage stop', 'Silk loom & lacquer toy studio', 'Evening palace illumination finale'],
  },
  {
    id: 'slow-two-day',
    title: '2-Day Slow Mysuru Blueprint',
    duration: '2 relaxed days',
    icon: Clock3,
    summary:
      'Split North Mysuru’s craft quarters from the Palace & South heritage sites so every visit feels unhurried and you can ask artisans about their work.',
    stops: ['Day 1: Palace + Devaraja Market + silk & food', 'Day 2: Stepwells + Ganjifa + rosewood inlay workshops'],
  },
];

export function TrailView() {
  const { user } = useAuth();
  const {
    spots,
    trailIds,
    bookings,
    reviews,
    toggleTrailStop,
    loadTrailPreset,
    showQuietTrail,
    setActiveTab,
    openStory,
  } = useAppState();
  const [mode, setMode] = useState<'walking' | 'eauto'>('walking');

  const storageKey = `btp-visited-stops-${user?.id ?? 'guest'}`;
  const [visitedIds, setVisitedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(visitedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, visitedIds]);

  const toggleVisited = (spotId: string) => {
    setVisitedIds((prev) =>
      prev.includes(spotId) ? prev.filter((id) => id !== spotId) : [...prev, spotId],
    );
  };

  const trailSpots = trailIds
    .map((id) => spots.find((s) => s.id === id))
    .filter((s): s is Spot => Boolean(s));

  const completedInTrail = trailSpots.filter((s) => visitedIds.includes(s.id)).length;
  // Count full palaces filled (every 100% completed trail or every 4 visited stops = 1 filled palace)
  const palacesFilled =
    trailSpots.length > 0 && completedInTrail === trailSpots.length
      ? Math.max(1, Math.floor(visitedIds.length / Math.max(1, Math.min(4, trailSpots.length))))
      : Math.floor(visitedIds.length / 4);

  const myReviewCount = user ? reviews.filter((r) => r.travelerUserId === user.id).length : 0;
  const myBookingCount = user ? bookings.filter((b) => b.travelerUserId === user.id).length : 0;
  const hasGiInTrail = trailSpots.some((s) => s.giTagged);

  const getPresetSpotIds = (planId: string): string[] => {
    if (planId === 'morning-royal') {
      return spots
        .filter((s) => s.status === 'open' && (s.giTagged || s.category === 'food' || s.category === 'heritage'))
        .slice(0, 3)
        .map((s) => s.id);
    }
    if (planId === 'full-heritage') {
      return spots.slice(0, 4).map((s) => s.id);
    }
    return spots
      .filter((s) => s.giTagged || s.category === 'craft' || s.category === 'heritage')
      .slice(0, 5)
      .map((s) => s.id);
  };

  if (trailSpots.length === 0) {
    const hasGiSpots = spots.some((s) => s.giTagged && s.status === 'open');
    return (
      <div className="mx-auto max-w-md px-4 pt-6 lg:max-w-2xl">
        <p className="section-kicker text-primary">Your slow Mysuru</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight">
          A trail worth taking slowly.
        </h1>

        <div className="mt-5">
          <PalaceProgress
            completedCount={0}
            totalCount={0}
            palacesFilled={palacesFilled}
          />
        </div>

        <div className="mt-5">
          <TripPlannerChatbot />
        </div>

        <div className="mt-5 rounded-3xl border border-border bg-card p-6 text-center shadow-paper">
          <Sparkles className="mx-auto size-8 text-heritage" />
          <h2 className="mt-4 font-display text-2xl font-semibold">
            Your trail is empty for now.
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Add studios from Discover to stitch them into a walking or e-auto timeline.
          </p>
          <button
            type="button"
            onClick={() => (hasGiSpots ? void showQuietTrail() : setActiveTab('discover'))}
            className="pressable mt-5 min-h-12 w-full rounded-full bg-primary text-xs font-bold text-primary-foreground"
          >
            {hasGiSpots ? 'Add open GI-tagged studios' : 'Browse Discover'}
          </button>
        </div>

        <section className="mb-6 mt-5 rounded-3xl border border-border bg-card p-5 shadow-paper">
          <p className="section-kicker text-primary">Heritage trip planner</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">
            Best ways to organize your Mysuru trip
          </h2>
          <div className="mt-4 space-y-3">
            {HERITAGE_TRIP_PLANS.map((plan) => {
              const Icon = plan.icon;
              return (
                <article
                  key={plan.id}
                  className="rounded-2xl border border-border/70 bg-background p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ochre-soft text-primary">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg font-semibold leading-5">{plan.title}</h3>
                      <p className="mt-0.5 text-[10px] font-bold text-live">{plan.duration}</p>
                      <p className="mt-2 text-xs leading-5 text-muted-foreground">{plan.summary}</p>
                      <button
                        type="button"
                        disabled={spots.length === 0}
                        onClick={() => void loadTrailPreset(getPresetSpotIds(plan.id), plan.title)}
                        className="pressable mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[11px] font-bold text-primary-foreground disabled:opacity-50"
                      >
                        <Sparkles className="size-3 text-heritage" /> Load this plan into My Trail
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <div className="mb-6">
          <HeritageBadges
            trailCount={0}
            visitedCount={visitedIds.length}
            palacesFilled={palacesFilled}
            hasGiInTrail={false}
            reviewCount={myReviewCount}
            bookingCount={myBookingCount}
          />
        </div>
      </div>
    );
  }

  let runningMinutes = 600;
  const schedule = trailSpots.map((spot, idx) => {
    if (idx > 0) {
      runningMinutes += mode === 'walking' ? 12 + idx * 2 : 7 + idx;
    }
    const start = runningMinutes;
    runningMinutes += spot.duration;
    return { spot, start, index: idx };
  });

  const totalCost = trailSpots.reduce((sum, s) => sum + s.price, 0);
  const totalMinutes =
    trailSpots.reduce((sum, s) => sum + s.duration, 0) +
    Math.max(0, trailSpots.length - 1) * (mode === 'walking' ? 16 : 9);

  return (
    <div className="mx-auto w-full max-w-md px-4 pt-5 lg:max-w-2xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="section-kicker text-primary">My Trail · Today</p>
          <h1 className="mt-2 font-display text-[36px] font-semibold leading-[1.05] tracking-[-0.035em]">
            Slow Mysuru,
            <br />
            <span className="italic text-primary">stitched together.</span>
          </h1>
        </div>
        <span className="numeric mt-2 rounded-full bg-ochre-soft px-3 py-2 text-[10px] font-extrabold text-primary">
          {trailSpots.length} {trailSpots.length === 1 ? 'stop' : 'stops'}
        </span>
      </div>

      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        One gentle timeline, with the last mile made clear between every doorway.
      </p>

      <div className="mt-5">
        <PalaceProgress
          completedCount={completedInTrail}
          totalCount={trailSpots.length}
          palacesFilled={palacesFilled}
        />
      </div>

      <div className="mt-5">
        <TripPlannerChatbot />
      </div>

      <div
        className="mt-5 grid grid-cols-2 rounded-2xl border border-border bg-card p-1.5"
        role="group"
        aria-label="Trail transit mode"
      >
        <button
          type="button"
          aria-pressed={mode === 'walking'}
          onClick={() => setMode('walking')}
          className={`pressable flex min-h-12 items-center justify-center gap-2 rounded-xl text-xs font-bold ${
            mode === 'walking' ? 'bg-live text-live-foreground' : 'text-muted-foreground'
          }`}
        >
          <Footprints className="size-4" /> Walking Loop
        </button>
        <button
          type="button"
          aria-pressed={mode === 'eauto'}
          onClick={() => setMode('eauto')}
          className={`pressable flex min-h-12 items-center justify-center gap-2 rounded-xl text-xs font-bold ${
            mode === 'eauto' ? 'bg-live text-live-foreground' : 'text-muted-foreground'
          }`}
        >
          <TramFront className="size-4" /> E-Auto Hop
        </button>
      </div>

      <div className="numeric mt-4 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card py-3 text-center">
        <div>
          <p className="text-sm font-extrabold text-primary">{formatClockMinutes(600)}</p>
          <p className="mt-1 text-[9px] font-semibold text-muted-foreground">Gentle start</p>
        </div>
        <div>
          <p className="text-sm font-extrabold text-primary">
            {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
          </p>
          <p className="mt-1 text-[9px] font-semibold text-muted-foreground">Trail time</p>
        </div>
        <div>
          <p className="text-sm font-extrabold text-primary">{formatINR(totalCost)}</p>
          <p className="mt-1 text-[9px] font-semibold text-muted-foreground">Direct · 1 guest</p>
        </div>
      </div>

      <div className="mt-6">
        {schedule.map(({ spot, start, index }) => (
          <div key={spot.id}>
            <article className="relative grid grid-cols-[46px_1fr] gap-3">
              <div className="flex flex-col items-center">
                <span className="numeric z-10 flex size-10 items-center justify-center rounded-full border-4 border-background bg-primary text-xs font-extrabold text-primary-foreground">
                  {index + 1}
                </span>
                {index < trailSpots.length - 1 && (
                  <span className="h-full w-px border-l border-dashed border-primary/40" />
                )}
              </div>

              <div
                className={`mb-4 overflow-hidden rounded-2xl border bg-card shadow-paper transition-colors ${
                  visitedIds.includes(spot.id) ? 'border-live/50 bg-emerald-soft/40' : 'border-border'
                }`}
              >
                <div className="flex items-center justify-between gap-2 px-4 pt-3">
                  <span className="numeric text-[11px] font-extrabold text-primary">
                    {formatClockMinutes(start)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleVisited(spot.id)}
                      aria-pressed={visitedIds.includes(spot.id)}
                      className={`pressable flex min-h-8 items-center gap-1 rounded-full px-2.5 text-[10px] font-bold ${
                        visitedIds.includes(spot.id)
                          ? 'bg-live text-live-foreground'
                          : 'border border-border bg-background text-primary'
                      }`}
                    >
                      {visitedIds.includes(spot.id) ? (
                        <>
                          <CheckCircle2 className="size-3.5" /> Visited
                        </>
                      ) : (
                        <>
                          <Circle className="size-3.5" /> Mark visited
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleTrailStop(spot.id)}
                      className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-primary"
                      aria-label={`Remove ${spot.shortName} from trail`}
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openStory(spot.id)}
                  className="flex w-full gap-3 px-4 pb-4 text-left"
                >
                  <CraftArt
                    kind={spot.art}
                    className="h-[74px] w-[76px] shrink-0 rounded-xl border border-border"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-lg font-semibold leading-5">
                      {spot.shortName}
                    </span>
                    <span className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
                      <MapPin className="size-3 text-primary" /> {spot.neighborhood}
                    </span>
                    <span className="numeric mt-2 block text-[10px] font-bold text-live">
                      {formatStatus(spot)} · {spot.duration} min
                    </span>
                  </span>
                  <ArrowRight className="mt-5 size-4 shrink-0 text-primary" />
                </button>
              </div>
            </article>

            {index < trailSpots.length - 1 && (
              <div className="relative -mt-2 mb-5 ml-[58px] rounded-2xl border border-dashed border-live/40 bg-emerald-soft p-3.5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold text-live">
                  {mode === 'walking' ? (
                    <Footprints className="size-4" />
                  ) : (
                    <TramFront className="size-4" />
                  )}
                  {mode === 'walking'
                    ? `Estimated ~${12 + (index + 1) * 2} min walk to the next door`
                    : `Estimated ~${7 + index + 1} min e-auto hop`}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setActiveTab('discover')}
        className="pressable mb-5 flex min-h-13 w-full items-center justify-center gap-2 rounded-full border border-primary bg-card text-xs font-bold text-primary"
      >
        <Plus className="size-4" /> Add another Mysuru gem
      </button>

      <section className="mb-6 rounded-3xl border border-border bg-card p-5 shadow-paper">
        <p className="section-kicker text-primary">Heritage trip planner</p>
        <h2 className="mt-1 font-display text-2xl font-semibold">
          Best ways to organize your Mysuru trip
        </h2>
        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
          Group nearby royal landmarks and living craft lanes together to see the most heritage
          without rushing.
        </p>

        <div className="mt-4 space-y-3">
          {HERITAGE_TRIP_PLANS.map((plan) => {
            const Icon = plan.icon;
            return (
              <article
                key={plan.id}
                className="rounded-2xl border border-border/70 bg-background p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ochre-soft text-primary">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-semibold leading-5">{plan.title}</h3>
                    <p className="mt-0.5 text-[10px] font-bold text-live">{plan.duration}</p>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">{plan.summary}</p>
                    <ol className="mt-2.5 flex flex-wrap gap-1.5">
                      {plan.stops.map((step, i) => (
                        <li
                          key={step}
                          className="rounded-full bg-card px-2.5 py-1 text-[10px] font-semibold text-foreground"
                        >
                          {i + 1}. {step}
                        </li>
                      ))}
                    </ol>
                    <button
                      type="button"
                      disabled={spots.length === 0}
                      onClick={() => void loadTrailPreset(getPresetSpotIds(plan.id), plan.title)}
                      className="pressable mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[11px] font-bold text-primary-foreground disabled:opacity-50"
                    >
                      <Sparkles className="size-3 text-heritage" /> Load this plan into My Trail
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="mb-6">
        <HeritageBadges
          trailCount={trailSpots.length}
          visitedCount={visitedIds.length}
          palacesFilled={palacesFilled}
          hasGiInTrail={hasGiInTrail}
          reviewCount={myReviewCount}
          bookingCount={myBookingCount}
        />
      </div>

      <div className="flex items-center justify-center gap-2 pb-3 text-center text-[10px] font-semibold text-live">
        <Check className="size-3.5" /> Live studio hours from Supabase · ₹0 commission
      </div>
    </div>
  );
}
