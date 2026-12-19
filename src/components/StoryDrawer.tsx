import { BadgeCheck, Check, Clock3, MapPin, Navigation, Plus } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { formatINR, formatStatus } from '../lib/format';
import { BookingFlow } from './BookingFlow';
import { CraftArt } from './CraftArt';
import { SheetModal } from './SheetModal';
import { VoiceNotePlayer } from './VoiceNotePlayer';

export function StoryDrawer() {
  const { spots, storySpotId, closeStory, trailIds, toggleTrailStop } = useAppState();
  const spot = spots.find((s) => s.id === storySpotId);
  if (!spot) return null;

  const inTrail = trailIds.includes(spot.id);

  return (
    <SheetModal title={spot.shortName} onClose={closeStory}>
      <div className="relative">
        <CraftArt kind={spot.art} className="h-52 w-full" />
        <div className="absolute bottom-4 left-4 flex gap-2">
          <span
            className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
              spot.status === 'open'
                ? 'bg-live text-live-foreground'
                : 'bg-heritage text-heritage-foreground'
            }`}
          >
            {formatStatus(spot)}
          </span>
          {spot.giTagged && (
            <span className="flex items-center gap-1 rounded-full bg-background px-3 py-1.5 text-[10px] font-bold text-primary">
              <BadgeCheck className="size-3 text-heritage" /> GI-verified origin
            </span>
          )}
        </div>
      </div>

      <div className="space-y-5 p-5 pb-10">
        <div>
          <p className="section-kicker flex items-center gap-1.5">
            <MapPin className="size-3 text-primary" /> {spot.neighborhood} · {spot.distance}
          </p>
          <h2 className="mt-2 font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.03em]">
            {spot.name}
          </h2>
          <p className="mt-3 font-display text-lg italic leading-6 text-primary">
            “{spot.story}”
          </p>
        </div>

        <div className="flex items-center gap-3 border-y border-border/70 py-4">
          <div className="flex size-11 items-center justify-center rounded-full bg-primary font-display text-lg font-semibold text-primary-foreground">
            {spot.artisan.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold">{spot.artisan}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {spot.artisanRole} · Your direct host
            </p>
          </div>
          <button
            type="button"
            onClick={() => toggleTrailStop(spot.id)}
            className={`pressable flex size-11 items-center justify-center rounded-full border ${
              inTrail
                ? 'border-live bg-live text-live-foreground'
                : 'border-primary text-primary'
            }`}
            aria-label={inTrail ? 'Remove from My Trail' : 'Add to My Trail'}
          >
            {inTrail ? <Check className="size-4" /> : <Plus className="size-4" />}
          </button>
        </div>

        <p className="text-sm leading-7 text-muted-foreground">{spot.description}</p>

        <VoiceNotePlayer spot={spot} />

        <div className="rounded-2xl border border-border bg-background p-4">
          <p className="section-kicker">Last-mile, made clear</p>
          <p className="mt-2 text-xs font-semibold leading-5">{spot.address}</p>
          <div className="mt-3 flex items-center gap-2 text-[11px] font-bold text-live">
            <Navigation className="size-3.5" /> {spot.walkFromPalace} min walk from Palace ·
            e-auto ~₹30–₹50
          </div>
        </div>

        <div>
          <p className="section-kicker">Materials &amp; making time</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {spot.materials.map((m) => (
              <span
                key={m}
                className="rounded-full border border-border bg-card px-3 py-2 text-[10px] font-semibold"
              >
                {m}
              </span>
            ))}
          </div>
          {spot.certificationId && (
            <p className="numeric mt-3 text-[10px] font-bold text-muted-foreground">
              Certification · {spot.certificationId} · Typical piece {spot.hours} hours
            </p>
          )}
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-primary px-4 py-3 text-primary-foreground">
          <div>
            <p className="text-[10px] text-primary-foreground/70">{spot.experienceLabel}</p>
            <p className="numeric mt-1 text-lg font-extrabold">
              {spot.price === 0 ? 'Free' : formatINR(spot.price)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-primary-foreground/70">Duration</p>
            <p className="numeric mt-1 flex items-center gap-1 text-sm font-bold">
              <Clock3 className="size-3.5" /> {spot.duration} min
            </p>
          </div>
        </div>

        <BookingFlow key={`${spot.id}-${spot.status}`} spot={spot} />
      </div>
    </SheetModal>
  );
}
