import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Check,
  Clock3,
  Compass,
  ExternalLink,
  MapPin,
  QrCode,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { CraftArt } from '../components/CraftArt';
import { useAppState } from '../context/AppStateContext';
import { formatINR } from '../lib/format';

export function PassesView() {
  const { bookings, spots, setActiveTab, openStory } = useAppState();
  const [expandedId, setExpandedId] = useState<string | null>(bookings[0]?.id ?? null);

  return (
    <div className="mx-auto w-full max-w-md px-4 pt-5 lg:max-w-2xl">
      <p className="section-kicker text-primary">Your direct connections</p>
      <h1 className="mt-2 font-display text-[38px] font-semibold leading-tight tracking-[-0.035em]">
        Doorways,
        <br />
        <span className="italic text-primary">kept in one place.</span>
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Your studio location QR codes and entry passes, ready before you ring the doorbell.
      </p>

      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-emerald-soft p-4 text-live">
        <ShieldCheck className="size-6 shrink-0" />
        <div>
          <p className="text-xs font-extrabold">Every rupee goes to your host.</p>
          <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
            ₹0 platform fee on every pass. No commission, ever.
          </p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="mt-5 rounded-3xl border border-border bg-card p-6 text-center shadow-paper">
          <BookOpen className="mx-auto size-8 text-heritage" />
          <h2 className="mt-3 font-display text-2xl font-semibold">No passes yet</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Book an open studio from Discover and your location QR entry pass will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {bookings.map((booking) => {
            const spot = spots.find((s) => s.id === booking.spotId);
            if (!spot) return null;
            const isOpen = expandedId === booking.id;
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${spot.geo.lat},${spot.geo.lng}`;

            return (
              <article
                key={booking.id}
                className="overflow-hidden rounded-3xl border border-border bg-card shadow-paper"
              >
                <div className="relative">
                  <CraftArt kind={spot.art} className="h-28 w-full" />
                  <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-live px-3 py-1.5 text-[10px] font-bold text-live-foreground">
                    <Check className="size-3" /> Confirmed direct
                  </span>
                </div>

                <div className="p-4">
                  <p className="section-kicker">{booking.passCode}</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold leading-7">
                    {spot.shortName}
                  </h2>
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                    <MapPin className="size-3 text-primary" /> {spot.neighborhood} · {spot.artisan}
                  </p>

                  <div className="numeric mt-4 grid grid-cols-3 rounded-xl bg-background py-3 text-center">
                    <div>
                      <Clock3 className="mx-auto size-3.5 text-primary" />
                      <p className="mt-1.5 text-[11px] font-extrabold">{booking.slot}</p>
                      <p className="mt-0.5 text-[9px] text-muted-foreground">Slot</p>
                    </div>
                    <div>
                      <Users className="mx-auto size-3.5 text-primary" />
                      <p className="mt-1.5 text-[11px] font-extrabold">{booking.guests}</p>
                      <p className="mt-0.5 text-[9px] text-muted-foreground">
                        {booking.guests === 1 ? 'Guest' : 'Guests'}
                      </p>
                    </div>
                    <div>
                      <BadgeCheck className="mx-auto size-3.5 text-live" />
                      <p className="mt-1.5 text-[11px] font-extrabold text-live">
                        {formatINR(booking.amount)}
                      </p>
                      <p className="mt-0.5 text-[9px] text-muted-foreground">₹0 fee</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : booking.id)}
                    aria-expanded={isOpen}
                    className="pressable mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground"
                  >
                    <QrCode className="size-4" />
                    {isOpen ? 'Hide location & entry QR' : 'Show location & entry QR'}
                  </button>

                  <button
                    type="button"
                    onClick={() => openStory(spot.id)}
                    className="pressable mt-2 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full border border-heritage/40 bg-ochre-soft/60 text-xs font-bold text-primary"
                  >
                    <Star className="size-3.5 fill-heritage text-heritage" /> Rate &amp; review this shop
                  </button>

                  {isOpen && (
                    <div className="fade-enter mt-4 border-t border-dashed border-border pt-4 text-center">
                      <div className="mx-auto w-fit rounded-2xl border border-border bg-background p-3">
                        <QRCodeSVG
                          value={mapsUrl}
                          size={168}
                          marginSize={2}
                          fgColor="var(--foreground)"
                          bgColor="var(--background)"
                        />
                      </div>
                      <p className="mt-3 text-[11px] font-bold">
                        Scan to open {spot.shortName} location in Maps
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                        {spot.address}
                      </p>
                      <p className="numeric mt-1 text-[10px] text-live">
                        {spot.geo.lat.toFixed(5)}, {spot.geo.lng.toFixed(5)} · Show{' '}
                        {booking.passCode} at the door
                      </p>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pressable mt-3 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 text-[11px] font-bold text-primary"
                      >
                        <ExternalLink className="size-3.5" /> Open location in Maps
                      </a>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => setActiveTab('discover')}
        className="pressable mb-4 mt-5 flex min-h-13 w-full items-center justify-center gap-2 rounded-full border border-primary bg-card text-xs font-bold text-primary"
      >
        <Compass className="size-4" /> Find another open door <ArrowRight className="size-4" />
      </button>
    </div>
  );
}
