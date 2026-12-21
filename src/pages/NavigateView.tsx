import {
  AlertCircle,
  Car,
  Clock3,
  CornerUpRight,
  Footprints,
  LoaderCircle,
  LocateFixed,
  MapPin,
  Navigation,
  Square,
  TrafficCone,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SatelliteMap } from '../components/SatelliteMap';
import { useAppState } from '../context/AppStateContext';
import { formatDistance } from '../lib/format';
import { fetchRoute, haversineMeters } from '../lib/routing';
import type { LatLng, TravelMode, WalkingRoute } from '../types';

const MOVEMENT_THRESHOLD_METERS = 15;

export function NavigateView() {
  const { spots, selectedSpotId, setSelectedSpotId } = useAppState();
  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [watching, setWatching] = useState(false);
  const [locError, setLocError] = useState('');
  const [travelMode, setTravelMode] = useState<TravelMode>('driving');
  const [route, setRoute] = useState<WalkingRoute | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [hasStartedMoving, setHasStartedMoving] = useState(false);
  const [distanceMovedMeters, setDistanceMovedMeters] = useState(0);
  const watchIdRef = useRef<number | null>(null);
  const startLocationRef = useRef<LatLng | null>(null);

  const selectedSpot = spots.find((s) => s.id === selectedSpotId) ?? spots[0];

  // Reset movement tracking whenever the destination changes
  useEffect(() => {
    setHasStartedMoving(false);
    setDistanceMovedMeters(0);
    startLocationRef.current = null;
  }, [selectedSpotId]);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    watchIdRef.current = null;
    setWatching(false);
  }, []);

  const startWatching = useCallback(() => {
    setLocError('');
    if (!navigator.geolocation) {
      setLocError(
        'This browser does not provide live location. You can still explore the satellite map.',
      );
      return;
    }
    stopWatching();
    setWatching(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const nextLoc: LatLng = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(nextLoc);
        setAccuracy(pos.coords.accuracy);
        setLocError('');

        if (!startLocationRef.current) {
          startLocationRef.current = nextLoc;
          return;
        }
        const moved = haversineMeters(startLocationRef.current, nextLoc);
        setDistanceMovedMeters(moved);
        const speed = pos.coords.speed ?? 0;
        if (moved >= MOVEMENT_THRESHOLD_METERS || speed > 0.6) {
          setHasStartedMoving(true);
        }
      },
      (err) => {
        setWatching(false);
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission is off. Allow location access in your browser settings to see live navigation and ETA.'
            : 'Your live location is unavailable right now. Move outdoors or check your device location setting.',
        );
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );
  }, [stopWatching]);

  useEffect(() => {
    startWatching();
    return () => {
      stopWatching();
    };
  }, [startWatching, stopWatching]);

  const computeRoute = useCallback(
    async (origin: LatLng, mode: TravelMode) => {
      if (!selectedSpot) return;
      setRouteError('');
      setRouteLoading(true);
      try {
        const result = await fetchRoute(origin, selectedSpot, mode);
        setRoute(result);
      } catch (err) {
        setRouteError(err instanceof Error ? err.message : 'Unable to compute route.');
      } finally {
        setRouteLoading(false);
      }
    },
    [selectedSpot],
  );

  useEffect(() => {
    if (!userLocation || !selectedSpot) return;
    computeRoute(userLocation, travelMode);
  }, [userLocation?.lat, userLocation?.lng, selectedSpot?.id, travelMode, computeRoute]);

  const etaMinutes = route ? Math.max(1, Math.round(route.durationSeconds / 60)) : null;

  return (
    <div className="mx-auto w-full max-w-md px-4 pt-5 lg:max-w-5xl">
      <p className="section-kicker flex items-center gap-2 text-primary">
        <Navigation className="size-3.5" /> Live traveler navigation
      </p>
      <h1 className="mt-2 font-display text-[38px] font-semibold leading-[1.03] tracking-[-0.04em]">
        Mysuru, beneath <span className="italic text-primary">your feet.</span>
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Live satellite view with ETA. Traffic signs appear{' '}
        <strong className="text-foreground">only after you start moving</strong> toward your
        destination. Your location appears as a <strong className="text-foreground">triangle pin</strong>{' '}
        and your destination as a <strong className="text-foreground">round dot</strong>.
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
        <SatelliteMap
          spots={spots}
          selectedSpotId={selectedSpotId}
          onSelectSpot={(id) => {
            setSelectedSpotId(id);
            setRoute(null);
            setHasStartedMoving(false);
            setDistanceMovedMeters(0);
            startLocationRef.current = null;
          }}
          userLocation={userLocation}
          route={route}
          travelMode={travelMode}
          showTrafficControl
          defaultTrafficOn
          hasStartedMoving={hasStartedMoving}
        />

        <div className="space-y-4">
          <section className="rounded-3xl border border-border bg-card p-4 shadow-paper">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="section-kicker text-primary">Your position</p>
                <h2 className="mt-1 font-display text-xl font-semibold">
                  {watching
                    ? userLocation
                      ? 'Live GPS is on'
                      : 'Requesting GPS…'
                    : userLocation
                      ? 'Location paused'
                      : 'Location needed'}
                </h2>
              </div>
              <LocateFixed
                className={`size-6 ${watching ? 'pulse-live text-live' : 'text-muted-foreground'}`}
              />
            </div>
            <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
              Location stays only on this screen while you navigate. Never saved to your profile.
            </p>
            {accuracy !== null && (
              <p className="numeric mt-2 text-[10px] font-bold text-live">
                Accuracy · approximately {Math.round(accuracy)} m
              </p>
            )}
            {locError && (
              <p
                role="alert"
                className="mt-3 flex gap-2 rounded-xl bg-destructive/10 p-3 text-[10px] font-semibold leading-5 text-destructive"
              >
                <AlertCircle className="size-4 shrink-0" />
                {locError}
              </p>
            )}
            <button
              type="button"
              onClick={watching ? stopWatching : startWatching}
              className={`pressable mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full text-xs font-bold ${
                watching
                  ? 'border border-primary bg-background text-primary'
                  : 'bg-live text-live-foreground'
              }`}
            >
              {watching ? <Square className="size-4" /> : <LocateFixed className="size-4" />}
              {watching
                ? 'Stop live location'
                : userLocation
                  ? 'Resume live location'
                  : 'Allow live location'}
            </button>
          </section>

          <section className="rounded-3xl border border-border bg-card p-4 shadow-paper">
            <label className="section-kicker text-primary" htmlFor="route-destination">
              Guide me to
            </label>

            {spots.length === 0 ? (
              <p className="mt-3 rounded-2xl bg-background p-3 text-xs leading-5 text-muted-foreground">
                No destinations listed yet. Once studios are added to Supabase, they will appear
                here automatically.
              </p>
            ) : (
              <>
                <select
                  id="route-destination"
                  value={selectedSpotId}
                  onChange={(e) => {
                    setSelectedSpotId(e.target.value);
                    setRoute(null);
                  }}
                  className="mt-2 min-h-12 w-full rounded-xl border border-input bg-background px-3 text-xs font-bold text-foreground"
                >
                  {spots.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.shortName} · {s.neighborhood}
                    </option>
                  ))}
                </select>

                <div
                  className="mt-3 grid grid-cols-2 rounded-xl border border-border bg-background p-1"
                  role="group"
                  aria-label="Travel mode"
                >
                  <button
                    type="button"
                    aria-pressed={travelMode === 'driving'}
                    onClick={() => setTravelMode('driving')}
                    className={`pressable flex min-h-10 items-center justify-center gap-1.5 rounded-lg text-[11px] font-bold ${
                      travelMode === 'driving'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    <Car className="size-3.5" /> Drive / E-Auto
                  </button>
                  <button
                    type="button"
                    aria-pressed={travelMode === 'foot'}
                    onClick={() => setTravelMode('foot')}
                    className={`pressable flex min-h-10 items-center justify-center gap-1.5 rounded-lg text-[11px] font-bold ${
                      travelMode === 'foot'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    <Footprints className="size-3.5" /> Walk
                  </button>
                </div>

                {selectedSpot && (
                  <div className="mt-3 rounded-2xl bg-background p-3">
                    <p className="flex items-start gap-2 text-[11px] font-bold">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                      {selectedSpot.name}
                    </p>
                    <p className="mt-1.5 pl-6 text-[10px] leading-5 text-muted-foreground">
                      {selectedSpot.address}
                    </p>
                  </div>
                )}

                {route && etaMinutes !== null && (
                  <div className="mt-3 flex items-center justify-between rounded-2xl bg-emerald-soft px-3.5 py-2.5 text-[11px] font-bold text-live">
                    <span className="numeric flex items-center gap-1.5">
                      <Clock3 className="size-3.5" />
                      {etaMinutes} min · {formatDistance(route.distanceMeters)}
                    </span>
                    {hasStartedMoving ? (
                      <span className="flex items-center gap-1 text-[10px]">
                        <TrafficCone className="size-3" />
                        {travelMode === 'driving'
                          ? route.trafficLevel === 'heavy'
                            ? 'Heavy'
                            : route.trafficLevel === 'moderate'
                              ? 'Moderate'
                              : 'Clear'
                          : 'On foot'}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-muted-foreground">
                        Start moving for traffic
                      </span>
                    )}
                  </div>
                )}

                {route && !hasStartedMoving && (
                  <p className="mt-2 text-center text-[10px] leading-4 text-muted-foreground">
                    Traffic signs appear automatically once you move at least{' '}
                    {MOVEMENT_THRESHOLD_METERS} m toward {selectedSpot?.shortName}
                    {distanceMovedMeters > 0 ? ` (${Math.round(distanceMovedMeters)} m so far)` : ''}.
                  </p>
                )}

                <button
                  type="button"
                  disabled={!userLocation || routeLoading || !selectedSpot}
                  onClick={() => userLocation && computeRoute(userLocation, travelMode)}
                  className="pressable mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground disabled:opacity-50"
                >
                  {routeLoading ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : travelMode === 'driving' ? (
                    <Car className="size-4" />
                  ) : (
                    <Footprints className="size-4" />
                  )}
                  {route ? 'Refresh route & traffic' : 'Get route & ETA'}
                </button>

                {!userLocation && (
                  <p className="mt-2 text-center text-[10px] text-muted-foreground">
                    Waiting for your live location to calculate ETA…
                  </p>
                )}
                {routeError && (
                  <p
                    role="alert"
                    className="mt-3 text-[10px] font-semibold leading-5 text-destructive"
                  >
                    {routeError}
                  </p>
                )}
              </>
            )}
          </section>
        </div>
      </div>

      {route && etaMinutes !== null && selectedSpot && (
        <section className="fade-enter mt-5 rounded-3xl border border-live/30 bg-emerald-soft p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="section-kicker text-live">
                {travelMode === 'driving' ? 'Driving / E-Auto route ready' : 'Walking route ready'}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                To {selectedSpot.shortName}
              </h2>
            </div>
            <div className="numeric flex gap-4 text-xs font-extrabold text-live">
              <span>{formatDistance(route.distanceMeters)}</span>
              <span className="flex items-center gap-1">
                <Clock3 className="size-3.5" />
                {etaMinutes} min
              </span>
            </div>
          </div>

          <ol className="mt-4 space-y-2">
            {route.steps.map((step, idx) => (
              <li
                key={`${idx}-${step.instruction}`}
                className="flex gap-3 rounded-2xl bg-background p-3"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <CornerUpRight className="size-3.5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold leading-5">{step.instruction}</p>
                  <p className="numeric mt-1 text-[9px] text-muted-foreground">
                    {formatDistance(step.distanceMeters)}
                    {step.durationSeconds > 0
                      ? ` · ${Math.max(1, Math.round(step.durationSeconds / 60))} min`
                      : ''}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <p className="mt-4 text-center text-[9px] leading-5 text-muted-foreground">
        Traffic overlay reflects estimated Mysuru road congestion along major corridors. Your host’s
        booking details provide final doorway guidance.
      </p>
    </div>
  );
}
