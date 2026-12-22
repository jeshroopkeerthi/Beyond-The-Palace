import {
  BadgeCheck,
  Camera,
  CameraOff,
  ExternalLink,
  HeartHandshake,
  Hourglass,
  MapPin,
  PackageCheck,
  QrCode,
  RotateCcw,
  ScanLine,
  Search,
  ShieldCheck,
  SwitchCamera,
} from 'lucide-react';
import jsQR from 'jsqr';
import { QRCodeSVG } from 'qrcode.react';
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { haversineMeters } from '../lib/routing';
import type { CraftPassport, Spot } from '../types';
import { SheetModal } from './SheetModal';

interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (opts?: { formats?: string[] }) => BarcodeDetectorLike;
  }
}

export function QrScannerModal() {
  const { scannerOpen, setScannerOpen, crafts, spots, tipCraft } = useAppState();
  const [mode, setMode] = useState<'choose' | 'scanning' | 'result'>('choose');
  const [scanned, setScanned] = useState<CraftPassport | null>(null);
  const [matchedSpot, setMatchedSpot] = useState<Spot | null>(null);
  const [query, setQuery] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraHint, setCameraHint] = useState('');

  const timerRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanFrameRef = useRef<number | null>(null);
  const lastMissRef = useRef<{ value: string; at: number } | null>(null);

  const stopCamera = useCallback(() => {
    if (scanFrameRef.current !== null) {
      window.cancelAnimationFrame(scanFrameRef.current);
      scanFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraStarting(false);
    setCameraHint('');
  }, []);

  const matchCraftValue = useCallback(
    (rawValue: string): { craft?: CraftPassport; spot?: Spot } | undefined => {
      const cleaned = rawValue.trim();
      const q = cleaned.toLowerCase();
      if (!q) return undefined;

      // 1. Direct certification ID or craft passport match
      const directCraft = crafts.find(
        (c) =>
          c.certificationId.toLowerCase() === q ||
          c.id.toLowerCase() === q ||
          `btp:verify:${c.certificationId}:${c.id}`.toLowerCase() === q,
      );
      if (directCraft) {
        return { craft: directCraft, spot: spots.find((s) => s.id === directCraft.spotId) };
      }

      // 2. Match Google Maps Location QR codes (e.g. ?query=12.3052,76.6552 or raw lat,lng)
      const coordMatch = cleaned.match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/);
      if (coordMatch) {
        const lat = Number(coordMatch[1]);
        const lng = Number(coordMatch[2]);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          let nearest: Spot | undefined;
          let minDist = Infinity;
          for (const s of spots) {
            const d = haversineMeters({ lat, lng }, s.geo);
            if (d < minDist) {
              minDist = d;
              nearest = s;
            }
          }
          if (nearest && minDist <= 250) {
            const linkedCraft = crafts.find((c) => c.spotId === nearest!.id);
            return { spot: nearest, craft: linkedCraft };
          }
        }
      }
      return undefined;
    },
    [crafts, spots],
  );

  const startScan = useCallback(
    (craft: CraftPassport, spot?: Spot) => {
      stopCamera();
      setLookupError('');
      setCameraError('');
      setMatchedSpot(spot ?? spots.find((s) => s.id === craft.spotId) ?? null);
      setMode('scanning');
      timerRef.current = window.setTimeout(() => {
        setScanned(craft);
        setMode('result');
      }, 550);
    },
    [spots, stopCamera],
  );

  const startCamera = useCallback(
    async (preferredFacing: 'environment' | 'user' = facingMode) => {
      setCameraError('');
      setLookupError('');
      setCameraHint('');

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Camera access is not supported in this browser. Please enter the certification ID below or select a registered craft.',
        );
        return;
      }

      stopCamera();
      setCameraStarting(true);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: preferredFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraActive(true);
        setCameraStarting(false);
        lastMissRef.current = null;

        const hasBarcodeDetector = typeof window.BarcodeDetector === 'function';
        let detector: BarcodeDetectorLike | null = null;
        if (hasBarcodeDetector && window.BarcodeDetector) {
          try {
            detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          } catch {
            detector = null;
          }
        }

        setCameraHint('Hold any Craft QR code in front of the camera — scanning live…');

        const handleDecoded = (raw: string) => {
          const cleaned = raw.trim();
          if (!cleaned) return false;
          const found = matchCraftValue(cleaned);
          if (found?.craft) {
            startScan(found.craft, found.spot);
            return true;
          }
          if (found?.spot) {
            stopCamera();
            setMatchedSpot(found.spot);
            setScanned({
              id: found.spot.id,
              spotId: found.spot.id,
              artisanUserId: found.spot.artisanUserId,
              itemName: `${found.spot.name} — Verified Location`,
              artisan: found.spot.artisan,
              neighborhood: found.spot.neighborhood,
              certificationId: found.spot.certificationId || 'PIN-VERIFIED',
              materials: found.spot.materials,
              hours: found.spot.hours,
            });
            setMode('result');
            return true;
          }
          const now = Date.now();
          if (
            !lastMissRef.current ||
            lastMissRef.current.value !== cleaned ||
            now - lastMissRef.current.at > 2500
          ) {
            lastMissRef.current = { value: cleaned, at: now };
            setQuery(cleaned);
            setLookupError(
              'Hmm, this seal isn’t in our royal ledger yet! We couldn’t find this QR in the Beyond the Palace registry.',
            );
          }
          return false;
        };

        const tick = async () => {
          const video = videoRef.current;
          if (!video || !streamRef.current) return;

          if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
            try {
              if (detector) {
                const codes = await detector.detect(video);
                if (codes.length > 0 && codes[0].rawValue) {
                  if (handleDecoded(codes[0].rawValue)) return;
                }
              }

              // Reliable cross-browser fallback via jsQR on offscreen canvas
              let canvas = canvasRef.current;
              if (!canvas) {
                canvas = document.createElement('canvas');
                canvasRef.current = canvas;
              }
              const targetW = Math.min(640, video.videoWidth);
              const scale = targetW / video.videoWidth;
              const targetH = Math.round(video.videoHeight * scale);
              canvas.width = targetW;
              canvas.height = targetH;
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(video, 0, 0, targetW, targetH);
                const imgData = ctx.getImageData(0, 0, targetW, targetH);
                const decoded = jsQR(imgData.data, targetW, targetH, {
                  inversionAttempts: 'dontInvert',
                });
                if (decoded?.data) {
                  if (handleDecoded(decoded.data)) return;
                }
              }
            } catch {
              // Ignore transient frame errors and keep scanning
            }
          }

          scanFrameRef.current = window.requestAnimationFrame(() => {
            void tick();
          });
        };

        scanFrameRef.current = window.requestAnimationFrame(() => {
          void tick();
        });
      } catch (err) {
        stopCamera();
        const message =
          err instanceof DOMException && err.name === 'NotAllowedError'
            ? 'Camera permission was denied. Allow camera access in your browser settings and try again.'
            : err instanceof DOMException && err.name === 'NotFoundError'
              ? 'No camera was found on this device. Enter the certification ID below instead.'
              : 'Could not start the camera. Close other apps using it and try again.';
        setCameraError(message);
      }
    },
    [facingMode, matchCraftValue, startScan, stopCamera],
  );

  useEffect(() => {
    if (scannerOpen) {
      setMode('choose');
      setScanned(null);
      setQuery('');
      setLookupError('');
      setCameraError('');
    } else {
      stopCamera();
    }
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      stopCamera();
    };
  }, [scannerOpen, stopCamera]);

  if (!scannerOpen) return null;

  const handleToggleFacing = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (cameraActive) {
      void startCamera(next);
    }
  };

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    const match = matchCraftValue(q);
    if (match?.craft) {
      startScan(match.craft, match.spot);
      return;
    }
    if (match?.spot) {
      setMatchedSpot(match.spot);
      setScanned({
        id: match.spot.id,
        spotId: match.spot.id,
        artisanUserId: match.spot.artisanUserId,
        itemName: `${match.spot.name} — Verified Location`,
        artisan: match.spot.artisan,
        neighborhood: match.spot.neighborhood,
        certificationId: match.spot.certificationId || 'PIN-VERIFIED',
        materials: match.spot.materials,
        hours: match.spot.hours,
      });
      setMode('result');
      return;
    }
    setLookupError(
      'Hmm, this seal isn’t in our royal ledger yet! We couldn’t find this QR in the Beyond the Palace registry.',
    );
  };

  const activeCraft = scanned ? (crafts.find((c) => c.id === scanned.id) ?? scanned) : null;
  const activeSpot =
    matchedSpot ?? (activeCraft ? spots.find((s) => s.id === activeCraft.spotId) ?? null : null);

  return (
    <SheetModal
      title="Scan Craft QR"
      onClose={() => {
        stopCamera();
        setScannerOpen(false);
      }}
      variant="modal"
    >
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
                    {activeSpot && (
                      <div className="mt-2 space-y-1.5">
                        <dd className="numeric text-[10px] font-bold text-[#9E2B25]">
                          {activeSpot.geo.lat.toFixed(6)}° N, {activeSpot.geo.lng.toFixed(6)}° E
                        </dd>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${activeSpot.geo.lat},${activeSpot.geo.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#B8893B] bg-card px-3 text-[10px] font-bold text-primary hover:bg-[#3B2416] hover:text-[#F4EBD9]"
                        >
                          <ExternalLink className="size-3" /> Open exact pin in Maps
                        </a>
                      </div>
                    )}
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
          <div className="relative h-56 overflow-hidden rounded-3xl bg-foreground shadow-inner">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-cover ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
            />

            {!cameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                <Camera className="size-10 text-background/35" />
                <p className="text-[11px] font-semibold text-background/70">
                  {cameraStarting ? 'Opening camera…' : 'Tap "Open Camera" to scan a QR tag live'}
                </p>
              </div>
            )}

            <div className="pointer-events-none absolute left-1/2 top-5 size-36 -translate-x-1/2">
              <span className="absolute left-0 top-0 size-7 rounded-tl-2xl border-l-4 border-t-4 border-heritage" />
              <span className="absolute right-0 top-0 size-7 rounded-tr-2xl border-r-4 border-t-4 border-heritage" />
              <span className="absolute bottom-0 left-0 size-7 rounded-bl-2xl border-b-4 border-l-4 border-heritage" />
              <span className="absolute bottom-0 right-0 size-7 rounded-br-2xl border-b-4 border-r-4 border-heritage" />
              {(mode === 'scanning' || cameraActive) && (
                <span className="scan-beam absolute inset-x-2 top-2 h-0.5 bg-heritage shadow-lifted" />
              )}
            </div>

            <div className="absolute inset-x-3 bottom-3 rounded-full bg-foreground/80 px-3 py-1.5 text-center text-[10px] font-semibold text-background backdrop-blur-sm">
              {mode === 'scanning'
                ? 'Reading the maker’s story…'
                : cameraActive
                  ? cameraHint || 'Scanning for Craft QR code…'
                  : 'Use your camera or enter a certification ID below'}
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={cameraStarting}
              onClick={() => (cameraActive ? stopCamera() : void startCamera(facingMode))}
              className={`pressable flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full text-xs font-bold ${
                cameraActive
                  ? 'border border-primary bg-background text-primary'
                  : 'bg-live text-live-foreground'
              }`}
            >
              {cameraActive ? <CameraOff className="size-4" /> : <Camera className="size-4" />}
              {cameraStarting
                ? 'Starting camera…'
                : cameraActive
                  ? 'Stop Camera'
                  : 'Open Camera'}
            </button>

            {cameraActive && (
              <button
                type="button"
                onClick={handleToggleFacing}
                aria-label="Switch camera"
                className="pressable flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-bold text-primary"
              >
                <SwitchCamera className="size-4" /> Flip
              </button>
            )}
          </div>

          {cameraError && (
            <p
              role="alert"
              className="mt-2 rounded-xl bg-destructive/10 p-2.5 text-[10px] font-semibold leading-4 text-destructive"
            >
              {cameraError}
            </p>
          )}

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
