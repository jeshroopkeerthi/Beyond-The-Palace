import {
  ArrowRight,
  Check,
  Footprints,
  MapPin,
  Plus,
  Sparkles,
  TramFront,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { CraftArt } from '../components/CraftArt';
import { useAppState } from '../context/AppStateContext';
import { formatClockMinutes, formatINR, formatStatus } from '../lib/format';
import type { Spot } from '../types';

export function TrailView() {
  const { spots, trailIds, toggleTrailStop, showQuietTrail, setActiveTab, openStory } =
    useAppState();
  const [mode, setMode] = useState<'walking' | 'eauto'>('walking');

  const trailSpots = trailIds
    .map((id) => spots.find((s) => s.id === id))
    .filter((s): s is Spot => Boolean(s));

  if (trailSpots.length === 0) {
    const hasGiSpots = spots.some((s) => s.giTagged && s.status === 'open');
    return (
      <div className="mx-auto max-w-md px-4 pt-6">
        <p className="section-kicker text-primary">Your slow Mysuru</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight">
          A trail worth taking slowly.
        </h1>
        <div className="mt-6 rounded-3xl border border-border bg-card p-6 text-center shadow-paper">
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

              <div className="mb-4 overflow-hidden rounded-2xl border border-border bg-card shadow-paper">
                <div className="flex items-center justify-between px-4 pt-3">
                  <span className="numeric text-[11px] font-extrabold text-primary">
                    {formatClockMinutes(start)}
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleTrailStop(spot.id)}
                    className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-primary"
                    aria-label={`Remove ${spot.shortName} from trail`}
                  >
                    <X className="size-4" />
                  </button>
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
        className="pressable mb-4 flex min-h-13 w-full items-center justify-center gap-2 rounded-full border border-primary bg-card text-xs font-bold text-primary"
      >
        <Plus className="size-4" /> Add another Mysuru gem
      </button>

      <div className="flex items-center justify-center gap-2 pb-3 text-center text-[10px] font-semibold text-live">
        <Check className="size-3.5" /> Live studio hours from Supabase · ₹0 commission
      </div>
    </div>
  );
}
