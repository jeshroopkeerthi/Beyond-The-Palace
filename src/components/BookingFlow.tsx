import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronLeft,
  Clock3,
  LoaderCircle,
  QrCode,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { calculateTotal, formatINR } from '../lib/format';
import type { Booking, Spot } from '../types';

export function BookingFlow({ spot }: { spot: Spot }) {
  const { createBooking, setActiveTab, closeStory, toggleTrailStop, trailIds } = useAppState();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [slot, setSlot] = useState('');
  const [guests, setGuests] = useState(1);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const pricing = calculateTotal(spot.price, guests);
  const inTrail = trailIds.includes(spot.id);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${spot.geo.lat},${spot.geo.lng}`;

  if (spot.price === 0 || spot.slots.length === 0) {
    return (
      <section className="rounded-2xl border border-border bg-ochre-soft p-4">
        <p className="section-kicker text-primary">
          {spot.price === 0 ? 'Free heritage stop' : 'Walk-in stop'}
        </p>
        <h3 className="mt-2 font-display text-xl font-semibold">
          Take the stories at your own pace.
        </h3>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          No ticket or booking slot needed. Add this stop to your trail and visit when open.
        </p>
        <button
          type="button"
          onClick={() => toggleTrailStop(spot.id)}
          className="pressable mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground"
        >
          {inTrail ? <Check className="size-4" /> : <QrCode className="size-4" />}
          {inTrail ? 'Added to My Trail' : 'Add stop to My Trail'}
        </button>
      </section>
    );
  }

  if (spot.status === 'closed') {
    return (
      <section className="rounded-2xl border border-border bg-card p-5 text-center">
        <Clock3 className="mx-auto size-6 text-muted-foreground" />
        <h3 className="mt-3 font-display text-xl font-semibold">
          Walk-ins are paused right now.
        </h3>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          The artisan updated their live status. Save this stop and check back later.
        </p>
        <button
          type="button"
          onClick={() => toggleTrailStop(spot.id)}
          className="pressable mt-4 min-h-12 w-full rounded-full border border-primary text-xs font-bold text-primary"
        >
          {inTrail ? 'Saved in My Trail' : 'Save for later in My Trail'}
        </button>
      </section>
    );
  }

  if (step === 4 && confirmed) {
    return (
      <section className="fade-enter overflow-hidden rounded-3xl border border-live bg-emerald-soft">
        <div className="border-b border-live/20 p-5 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-live text-live-foreground">
            <Check className="size-6" />
          </span>
          <p className="section-kicker mt-3 text-live">Direct booking confirmed</p>
          <h3 className="mt-1 font-display text-2xl font-semibold">Your doorway into Mysuru.</h3>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Scan this location QR to open {spot.shortName} in Maps and show your pass code at the
            studio.
          </p>
        </div>

        <div className="bg-background p-5 text-center">
          <div className="mx-auto w-fit rounded-2xl border border-border bg-background p-3 shadow-paper">
            <QRCodeSVG
              value={mapsUrl}
              size={176}
              marginSize={2}
              fgColor="var(--foreground)"
              bgColor="var(--background)"
              level="M"
            />
          </div>
          <p className="numeric mt-4 text-xl font-extrabold text-primary">
            {formatINR(confirmed.amount)}
          </p>
          <p className="mt-1 text-[11px] font-semibold text-live">
            ₹0 platform fee · payable directly to {spot.artisan}
          </p>

          <div className="mt-5 border-t border-dashed border-border pt-4 text-left">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Digital entry pass</span>
              <span className="numeric font-extrabold text-primary">{confirmed.passCode}</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-muted-foreground">Today’s slot</p>
                <p className="numeric mt-1 font-bold">{confirmed.slot}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Visitors</p>
                <p className="numeric mt-1 font-bold">
                  {confirmed.guests} {confirmed.guests === 1 ? 'guest' : 'guests'}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              closeStory();
              setActiveTab('passes');
            }}
            className="pressable mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground"
          >
            View my entry pass <ArrowRight className="size-4" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      className="rounded-3xl border border-border bg-card p-4"
      aria-label="Three-step direct booking"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="section-kicker text-primary">Zero-commission booking</p>
          <h3 className="mt-1 font-display text-xl font-semibold">
            Three taps. One open door.
          </h3>
        </div>
        <span className="numeric text-[10px] font-bold text-muted-foreground">{step}/3</span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-1.5" aria-label="Booking progress">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`h-1 rounded-full ${step >= idx ? 'bg-primary' : 'bg-border'}`}
          />
        ))}
      </div>

      {step === 1 && (
        <div className="fade-enter mt-5">
          <p className="flex items-center gap-2 text-xs font-bold">
            <Clock3 className="size-4 text-primary" /> 1. Choose a drop-in time today
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {spot.slots.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSlot(s);
                  setStep(2);
                }}
                className="pressable numeric min-h-12 rounded-xl border border-border bg-background text-xs font-bold text-foreground hover:border-primary hover:text-primary"
              >
                {s}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[10px] leading-4 text-muted-foreground">
            Live home-studio hours, saved directly to Supabase.
          </p>
        </div>
      )}

      {step === 2 && (
        <div className="fade-enter mt-5">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="mb-3 flex min-h-8 items-center gap-1 text-[10px] font-bold text-muted-foreground"
          >
            <ChevronLeft className="size-3" /> {slot}
          </button>
          <p className="flex items-center gap-2 text-xs font-bold">
            <Users className="size-4 text-primary" /> 2. How many are coming?
          </p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => {
                  setGuests(count);
                  setStep(3);
                }}
                className="pressable numeric min-h-14 rounded-xl border border-border bg-background text-lg font-extrabold text-foreground hover:border-primary hover:text-primary"
                aria-label={`${count} ${count === 1 ? 'guest' : 'guests'}`}
              >
                {count}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-muted-foreground">
            Small groups keep home studios comfortable.
          </p>
        </div>
      )}

      {step === 3 && (
        <div className="fade-enter mt-5">
          <button
            type="button"
            onClick={() => setStep(2)}
            className="mb-3 flex min-h-8 items-center gap-1 text-[10px] font-bold text-muted-foreground"
          >
            <ChevronLeft className="size-3" /> Change visitors
          </button>
          <p className="text-xs font-bold">3. Review your direct booking</p>
          <div className="mt-3 space-y-2 rounded-xl bg-background p-3 text-xs">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">
                {spot.experienceLabel} · {spot.duration} min
              </span>
              <span className="numeric font-semibold">
                {formatINR(spot.price)} × {guests}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Today at {slot}</span>
              <span className="numeric font-semibold">{formatINR(pricing.subtotal)}</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-border/70 pt-2">
              <span className="text-muted-foreground">Platform fee</span>
              <span className="numeric font-extrabold text-live">₹0</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-border pt-2 text-sm">
              <span className="font-bold">Total</span>
              <span className="numeric font-extrabold text-primary">
                {formatINR(pricing.total)}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-soft p-3 text-[11px] font-bold leading-5 text-live">
            <ShieldCheck className="size-5 shrink-0" /> ₹0 Platform Fee — 100% Direct to Artisan
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-xl bg-destructive/10 p-3 text-[11px] font-semibold text-destructive"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={async () => {
              setSubmitting(true);
              setError('');
              try {
                const booking = await createBooking({
                  spotId: spot.id,
                  slot,
                  guests,
                  amount: pricing.total,
                });
                setConfirmed(booking);
                setStep(4);
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Could not save booking.');
              } finally {
                setSubmitting(false);
              }
            }}
            className="pressable mt-4 flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground disabled:opacity-60"
          >
            {submitting ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <QrCode className="size-4" />
            )}
            Confirm Booking + Location Pass
          </button>

          <p className="mt-3 flex items-center justify-center gap-1 text-center text-[10px] text-muted-foreground">
            <BadgeCheck className="size-3 text-live" /> Instant pass · no commission · no hidden
            charges
          </p>
        </div>
      )}
    </section>
  );
}
