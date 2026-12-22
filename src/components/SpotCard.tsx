import { BadgeCheck, Bookmark, ChevronRight, Clock3, MapPin, Star } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { formatINR, formatStatus } from '../lib/format';
import type { Spot } from '../types';
import { CraftArt } from './CraftArt';
import { TiltGlareCard } from './EditorialMotion';

export function SpotCard({ spot }: { spot: Spot }) {
  const { selectedSpotId, setSelectedSpotId, openStory, trailIds, toggleTrailStop, getSpotRating } =
    useAppState();
  const isSelected = spot.id === selectedSpotId;
  const inTrail = trailIds.includes(spot.id);
  const rating = getSpotRating(spot.id);

  return (
    <TiltGlareCard
      maxTilt={3.5}
      className="w-[84vw] max-w-[340px] shrink-0 snap-center sm:w-[330px]"
    >
      <article
        data-spot-card={spot.id}
        onClick={() => setSelectedSpotId(spot.id)}
        className={`group h-full cursor-pointer overflow-hidden rounded-3xl border bg-card transition-all duration-200 ${
          isSelected ? 'border-primary shadow-lifted' : 'border-border shadow-paper'
        }`}
      >
      <div className="relative overflow-hidden">
        <CraftArt
          kind={spot.art}
          className="h-36 w-full transition-transform duration-500 group-hover:scale-[1.05]"
        />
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
          aria-label={inTrail ? `Remove ${spot.shortName} bookmark from trail` : `Bookmark ${spot.shortName} to trail`}
          title={inTrail ? 'Bookmarked in My Trail' : 'Bookmark to My Trail'}
          className={`pressable absolute right-3 top-0 flex h-12 w-9 items-end justify-center rounded-b-lg border-x border-b pb-2 shadow-paper transition-all duration-200 ${
            inTrail
              ? 'stamp-pop border-[#B8893B] bg-[#9E2B25] text-[#F4EBD9]'
              : 'border-[#B8893B]/60 bg-[#F8F1E2]/95 text-[#3B2416] hover:bg-[#3B2416] hover:text-[#B8893B]'
          }`}
        >
          <Bookmark className={`size-4 ${inTrail ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-muted-foreground">
          <div className="flex min-w-0 items-center gap-1 truncate">
            <MapPin className="size-3 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate">{spot.neighborhood}</span>
            <span aria-hidden="true">·</span>
            <span className="numeric shrink-0">{spot.distance}</span>
          </div>
          <span className="numeric flex shrink-0 items-center gap-1 rounded-full bg-ochre-soft px-2 py-0.5 text-[10px] font-extrabold text-primary">
            <Star className="size-3 fill-heritage text-heritage" />
            {rating.count > 0 ? `${rating.average} (${rating.count})` : 'New'}
          </span>
        </div>

        <h3 className="mt-2 min-h-[48px] font-display text-[21px] font-semibold leading-6 tracking-[-0.015em]">
          {spot.shortName}
        </h3>
        <p className="numeric mt-0.5 text-[9px] font-semibold tracking-[0.08em] text-[#9E2B25]/85">
          {spot.geo.lat.toFixed(4)}° N, {spot.geo.lng.toFixed(4)}° E
        </p>
        <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground">
          {spot.story}
        </p>

        {spot.artifactPriceMin !== undefined && spot.artifactPriceMax !== undefined && (
          <p className="numeric mt-2 text-[10px] font-bold text-live">
            Artifacts: {formatINR(spot.artifactPriceMin)} – {formatINR(spot.artifactPriceMax)}
          </p>
        )}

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
    </TiltGlareCard>
  );
}
