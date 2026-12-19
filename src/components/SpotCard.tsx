import { BadgeCheck, Check, ChevronRight, Clock3, MapPin, Plus } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { formatINR, formatStatus } from '../lib/format';
import type { Spot } from '../types';
import { CraftArt } from './CraftArt';

export function SpotCard({ spot }: { spot: Spot }) {
  const { selectedSpotId, setSelectedSpotId, openStory, trailIds, toggleTrailStop } =
    useAppState();
  const isSelected = spot.id === selectedSpotId;
  const inTrail = trailIds.includes(spot.id);

  return (
    <article
      data-spot-card={spot.id}
      onClick={() => setSelectedSpotId(spot.id)}
      className={`w-[84vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-3xl border bg-card transition-all duration-300 sm:w-[330px] ${
        isSelected ? 'border-primary shadow-lifted' : 'border-border shadow-paper'
      }`}
    >
      <div className="relative">
        <CraftArt kind={spot.art} className="h-36 w-full" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span
            className={`flex min-h-7 items-center gap-1.5 rounded-full border border-background/40 px-2.5 text-[10px] font-bold shadow-paper ${
              spot.status === 'open'
                ? 'bg-live text-live-foreground'
                : spot.status === 'later'
                  ? 'bg-heritage text-heritage-foreground'
                  : 'bg-muted text-muted-foreground'
            }`}
          >
            {spot.status === 'open' && (
              <span className="pulse-live size-1.5 rounded-full bg-live-foreground" />
            )}
            {formatStatus(spot)}
          </span>
          {spot.giTagged && (
            <span className="flex min-h-7 items-center gap-1 rounded-full bg-background/95 px-2.5 text-[10px] font-bold text-primary shadow-paper">
              <BadgeCheck className="size-3 text-heritage" /> GI-tagged
            </span>
          )}
          {!spot.giTagged && spot.category === 'food' && (
            <span className="flex min-h-7 items-center rounded-full bg-background/95 px-2.5 text-[10px] font-bold text-primary shadow-paper">
              Hidden eat
            </span>
          )}
          {!spot.giTagged && spot.category === 'heritage' && (
            <span className="flex min-h-7 items-center rounded-full bg-background/95 px-2.5 text-[10px] font-bold text-primary shadow-paper">
              Hidden heritage
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleTrailStop(spot.id);
          }}
          aria-label={inTrail ? `Remove ${spot.shortName} from trail` : `Add ${spot.shortName} to trail`}
          className={`pressable absolute bottom-3 right-3 flex size-11 items-center justify-center rounded-full border shadow-paper ${
            inTrail
              ? 'border-live bg-live text-live-foreground'
              : 'border-border bg-background text-primary'
          }`}
        >
          {inTrail ? <Check className="size-4" /> : <Plus className="size-5" />}
        </button>
      </div>

      <div className="p-4">
        <div className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
          <MapPin className="size-3 text-primary" aria-hidden="true" />
          {spot.neighborhood}
          <span aria-hidden="true">·</span>
          <span className="numeric">{spot.distance}</span>
        </div>

        <h3 className="mt-2 min-h-[50px] font-display text-[21px] font-semibold leading-6 tracking-[-0.015em]">
          {spot.shortName}
        </h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground">
          {spot.story}
        </p>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-border/70 pt-3">
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground">
              {spot.experienceLabel}
            </p>
            <p className="numeric mt-1 text-sm font-extrabold text-primary">
              {spot.price === 0 ? 'Free' : formatINR(spot.price)}
              <span className="ml-1.5 font-medium text-muted-foreground">
                · {spot.duration} min
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openStory(spot.id);
            }}
            className="pressable flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground"
            aria-label={`Open ${spot.shortName} story and booking`}
          >
            Step inside <ChevronRight className="size-3.5" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold text-live">
          <Clock3 className="size-3" aria-hidden="true" />
          {spot.price === 0
            ? 'Self-guided, start anytime'
            : '₹0 platform fee · direct to host'}
        </div>
      </div>
    </article>
  );
}
