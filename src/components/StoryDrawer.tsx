import { BadgeCheck, Check, Clock3, ExternalLink, LoaderCircle, MapPin, Navigation, Plus, QrCode, Star } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { type FormEvent, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { formatINR, formatStatus } from '../lib/format';
import { BookingFlow } from './BookingFlow';
import { CraftArt } from './CraftArt';
import { SheetModal } from './SheetModal';
import { VoiceNotePlayer } from './VoiceNotePlayer';

export function StoryDrawer() {
  const { spots, storySpotId, closeStory, trailIds, toggleTrailStop, reviews, addReview, getSpotRating } =
    useAppState();
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const spot = spots.find((s) => s.id === storySpotId);
  if (!spot) return null;

  const inTrail = trailIds.includes(spot.id);
  const spotReviews = reviews.filter((r) => r.spotId === spot.id);
  const ratingSummary = getSpotRating(spot.id);

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    setReviewError('');
    try {
      await addReview(spot.id, ratingInput, commentInput);
      setCommentInput('');
      setRatingInput(5);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Could not save review.');
    } finally {
      setSubmittingReview(false);
    }
  };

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
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="section-kicker flex items-center gap-1.5">
                <QrCode className="size-3.5 text-primary" /> Location QR &amp; last mile
              </p>
              <p className="mt-2 text-xs font-semibold leading-5">{spot.address}</p>
              <div className="mt-2.5 flex items-center gap-2 text-[11px] font-bold text-live">
                <Navigation className="size-3.5" /> {spot.walkFromPalace} min walk from Palace ·
                e-auto ~₹30–₹50
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${spot.geo.lat},${spot.geo.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[10px] font-bold text-primary"
              >
                <ExternalLink className="size-3" /> Open exact pin in Maps
              </a>
            </div>
            <div className="shrink-0 rounded-xl border border-border bg-white p-2 text-center shadow-sm">
              <QRCodeSVG
                value={`https://www.google.com/maps/search/?api=1&query=${spot.geo.lat},${spot.geo.lng}`}
                size={84}
                fgColor="#0F1115"
                bgColor="#FFFFFF"
              />
              <p className="numeric mt-1 text-[8px] font-bold text-muted-foreground">
                {spot.geo.lat.toFixed(4)}, {spot.geo.lng.toFixed(4)}
              </p>
            </div>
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
            {spot.artifactPriceMin !== undefined && spot.artifactPriceMax !== undefined && (
              <p className="numeric mt-0.5 text-[10px] text-heritage">
                Shop artifacts: {formatINR(spot.artifactPriceMin)} – {formatINR(spot.artifactPriceMax)}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-[10px] text-primary-foreground/70">Duration</p>
            <p className="numeric mt-1 flex items-center gap-1 text-sm font-bold">
              <Clock3 className="size-3.5" /> {spot.duration} min
            </p>
          </div>
        </div>

        <BookingFlow key={`${spot.id}-${spot.status}`} spot={spot} />

        <section className="rounded-3xl border border-border bg-card p-4 shadow-paper">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="section-kicker text-primary">Customer reviews</p>
              <h3 className="mt-0.5 font-display text-xl font-semibold">Rate this shop</h3>
            </div>
            <div className="numeric flex items-center gap-1.5 rounded-full bg-ochre-soft px-3 py-1.5 text-xs font-extrabold text-primary">
              <Star className="size-3.5 fill-heritage text-heritage" />
              {ratingSummary.count > 0
                ? `${ratingSummary.average} (${ratingSummary.count})`
                : 'No ratings yet'}
            </div>
          </div>

          <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
            <div>
              <p className="text-[11px] font-bold">Your rating</p>
              <div className="mt-1.5 flex gap-1.5" role="group" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} out of 5 stars`}
                    onClick={() => setRatingInput(star)}
                    className="pressable flex size-10 items-center justify-center rounded-xl border border-border bg-background"
                  >
                    <Star
                      className={`size-5 ${
                        star <= ratingInput
                          ? 'fill-heritage text-heritage'
                          : 'text-muted-foreground/40'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={2}
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Share your experience after visiting this shop…"
              className="w-full rounded-xl border border-input bg-background p-3 text-xs font-medium"
            />

            {reviewError && (
              <p role="alert" className="text-[10px] font-semibold text-destructive">
                {reviewError}
              </p>
            )}

            <button
              type="submit"
              disabled={submittingReview}
              className="pressable flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground disabled:opacity-60"
            >
              {submittingReview && <LoaderCircle className="size-4 animate-spin" />}
              Submit review
            </button>
          </form>

          {spotReviews.length > 0 && (
            <div className="mt-4 space-y-2.5 border-t border-border/70 pt-4">
              {spotReviews.slice(0, 6).map((rev) => (
                <div key={rev.id} className="rounded-2xl bg-background p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold">{rev.travelerName}</p>
                    <span className="numeric text-[10px] font-extrabold text-heritage">
                      {'★'.repeat(rev.rating)}
                      {'☆'.repeat(5 - rev.rating)}
                    </span>
                  </div>
                  {rev.comment && (
                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{rev.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </SheetModal>
  );
}
