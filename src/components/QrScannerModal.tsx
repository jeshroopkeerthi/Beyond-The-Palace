import {
  BadgeCheck,
  Camera,
  HeartHandshake,
  Hourglass,
  MapPin,
  PackageCheck,
  QrCode,
  RotateCcw,
  ScanLine,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import type { CraftPassport } from '../types';
import { SheetModal } from './SheetModal';

export function QrScannerModal() {
  const { scannerOpen, setScannerOpen, crafts, tipCraft } = useAppState();
  const [mode, setMode] = useState<'choose' | 'scanning' | 'result'>('choose');
  const [scanned, setScanned] = useState<CraftPassport | null>(null);
  const [query, setQuery] = useState('');
  const [lookupError, setLookupError] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (scannerOpen) {
      setMode('choose');
      setScanned(null);
      setQuery('');
      setLookupError('');
    }
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [scannerOpen]);

  if (!scannerOpen) return null;

  const startScan = (craft: CraftPassport) => {
    setLookupError('');
    setMode('scanning');
    timerRef.current = window.setTimeout(() => {
      setScanned(craft);
      setMode('result');
    }, 650);
  };

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    const match = crafts.find(
      (c) =>
        c.certificationId.toLowerCase() === q ||
        c.id.toLowerCase() === q ||
        `btp:verify:${c.certificationId}:${c.id}`.toLowerCase() === q,
    );
    if (!match) {
      setLookupError('No matching craft passport found in Supabase for that ID.');
      return;
    }
    startScan(match);
  };

  const activeCraft = scanned ? (crafts.find((c) => c.id === scanned.id) ?? scanned) : null;

  return (
    <SheetModal title="Scan Craft QR" onClose={() => setScannerOpen(false)} variant="modal">
      {mode === 'result' && activeCraft ? (
        <div className="fade-enter p-5">
          <div className="overflow-hidden rounded-3xl border border-live/40 bg-emerald-soft">
            <div className="p-5 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-live text-live-foreground">
                <ShieldCheck className="size-6" />
              </span>
              <p className="section-kicker mt-3 text-live">Verified Craft Provenance Passport</p>
              <h3 className="mt-2 font-display text-2xl font-semibold leading-7">
                {activeCraft.itemName}
              </h3>
              <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                Authentic origin · direct from the maker
              </p>
            </div>

            <div className="bg-background p-5">
              <div className="flex items-start gap-4">
                <div className="shrink-0 rounded-xl border border-border p-2">
                  <QRCodeSVG
                    value={`BTP:VERIFY:${activeCraft.certificationId}:${activeCraft.id}`}
                    size={82}
                    fgColor="var(--foreground)"
                    bgColor="var(--background)"
                  />
                </div>
                <div className="min-w-0">
                  <p className="section-kicker">GI-tag certification ID</p>
                  <p className="numeric mt-1 break-words text-xs font-extrabold text-primary">
                    {activeCraft.certificationId}
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-[10px] font-bold text-live">
                    <BadgeCheck className="size-3.5" /> Registry match verified
                  </p>
                </div>
              </div>

              <dl className="mt-5 space-y-4 border-t border-border pt-4">
                <div className="flex gap-3">
                  <PackageCheck className="mt-0.5 size-4 shrink-0 text-heritage" />
                  <div>
                    <dt className="text-[10px] font-semibold text-muted-foreground">
                      Artisan &amp; neighborhood
                    </dt>
                    <dd className="mt-1 text-xs font-bold">{activeCraft.artisan}</dd>
                    <dd className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                      <MapPin className="size-3" /> {activeCraft.neighborhood}, Mysuru
                    </dd>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Hourglass className="mt-0.5 size-4 shrink-0 text-heritage" />
                  <div>
                    <dt className="text-[10px] font-semibold text-muted-foreground">
                      Hours spent crafting
                    </dt>
                    <dd className="numeric mt-1 text-xs font-bold">
                      {activeCraft.hours} hours of skilled handwork
                    </dd>
                  </div>
                </div>

                {activeCraft.materials.length > 0 && (
                  <div>
                    <dt className="text-[10px] font-semibold text-muted-foreground">
                      Raw materials used
                    </dt>
                    <dd className="mt-2 flex flex-wrap gap-1.5">
                      {activeCraft.materials.map((m) => (
                        <span
                          key={m}
                          className="rounded-full bg-card px-2.5 py-1.5 text-[9px] font-semibold"
                        >
                          {m}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>

              <button
                type="button"
                disabled={activeCraft.tipped}
                onClick={() => tipCraft(activeCraft.id)}
                className="pressable mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground disabled:bg-live disabled:text-live-foreground"
              >
                <HeartHandshake className="size-4" />
                {activeCraft.tipped
                  ? '₹50 appreciation recorded'
                  : 'Send ₹50 appreciation · direct UPI'}
              </button>
              <p className="mt-2 text-center text-[9px] text-muted-foreground">
                ₹0 platform deduction. Your thanks goes to {activeCraft.artisan}.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setMode('choose');
              setScanned(null);
            }}
            className="pressable mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-card text-xs font-bold text-primary"
          >
            <RotateCcw className="size-4" /> Verify another craft
          </button>
        </div>
      ) : (
        <div className="p-5">
          <div className="relative h-48 overflow-hidden rounded-3xl bg-foreground shadow-inner">
            <div className="absolute inset-0 flex items-center justify-center">
              <Camera className="size-10 text-background/25" />
            </div>
            <div className="absolute left-1/2 top-4 size-40 -translate-x-1/2">
              <span className="absolute left-0 top-0 size-8 rounded-tl-2xl border-l-4 border-t-4 border-heritage" />
              <span className="absolute right-0 top-0 size-8 rounded-tr-2xl border-r-4 border-t-4 border-heritage" />
              <span className="absolute bottom-0 left-0 size-8 rounded-bl-2xl border-b-4 border-l-4 border-heritage" />
              <span className="absolute bottom-0 right-0 size-8 rounded-br-2xl border-b-4 border-r-4 border-heritage" />
              {mode === 'scanning' && (
                <span className="scan-beam absolute inset-x-2 top-2 h-0.5 bg-heritage shadow-lifted" />
              )}
            </div>
            <div className="absolute inset-x-4 bottom-3 rounded-full bg-foreground/75 px-3 py-1.5 text-center text-[10px] font-semibold text-background">
              {mode === 'scanning'
                ? 'Reading the maker’s story…'
                : 'Enter a tag ID or select a verified craft below'}
            </div>
          </div>

          <form onSubmit={handleLookup} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLookupError('');
                }}
                placeholder="Paste certification ID"
                className="min-h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-xs font-medium"
              />
            </div>
            <button
              type="submit"
              className="pressable min-h-11 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground"
            >
              Verify
            </button>
          </form>

          {lookupError && (
            <p role="alert" className="mt-2 text-[10px] font-semibold text-destructive">
              {lookupError}
            </p>
          )}

          <div className="mt-5">
            <p className="section-kicker text-primary">Registered craft passports</p>
            {crafts.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-border bg-card p-5 text-center">
                <QrCode className="mx-auto size-7 text-muted-foreground" />
                <p className="mt-2 text-xs font-bold">No craft tags registered yet</p>
                <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                  Artisans can generate provenance QR tags from their portal and they’ll appear
                  here automatically.
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                {crafts.map((craft) => (
                  <button
                    key={craft.id}
                    type="button"
                    disabled={mode === 'scanning'}
                    onClick={() => startScan(craft)}
                    className="pressable flex min-h-14 w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left disabled:opacity-50"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background text-primary">
                      <QrCode className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-bold">{craft.itemName}</span>
                      <span className="mt-0.5 block text-[10px] text-muted-foreground">
                        {craft.artisan} · {craft.neighborhood}
                      </span>
                    </span>
                    <ScanLine className="size-4 text-heritage" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </SheetModal>
  );
}
