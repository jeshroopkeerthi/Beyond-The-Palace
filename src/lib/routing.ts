import type { LatLng, Spot, TravelMode, WalkingRoute } from '../types';

export function haversineMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

function estimateTrafficLevel(): 'clear' | 'moderate' | 'heavy' {
  const hour = new Date().getHours();
  if ((hour >= 9 && hour <= 11) || (hour >= 17 && hour <= 20)) return 'heavy';
  if (hour >= 12 && hour <= 16) return 'moderate';
  return 'clear';
}

function trafficMultiplier(level: 'clear' | 'moderate' | 'heavy'): number {
  if (level === 'heavy') return 1.45;
  if (level === 'moderate') return 1.2;
  return 1.0;
}

function buildFallbackRoute(origin: LatLng, spot: Spot, mode: TravelMode): WalkingRoute {
  const dist = Math.max(80, Math.round(haversineMeters(origin, spot.geo) * 1.25));
  const trafficLevel = estimateTrafficLevel();
  const baseSpeed = mode === 'driving' ? 6.1 : 1.3; // m/s (~22 km/h drive, ~4.7 km/h walk)
  const durationSeconds = Math.round(
    (dist / baseSpeed) * (mode === 'driving' ? trafficMultiplier(trafficLevel) : 1),
  );
  const verb = mode === 'driving' ? 'Drive / ride' : 'Walk';

  return {
    distanceMeters: dist,
    durationSeconds,
    mode,
    trafficLevel,
    coordinates: [
      [origin.lat, origin.lng],
      [spot.geo.lat, spot.geo.lng],
    ],
    steps: [
      {
        instruction: `${verb} toward ${spot.neighborhood} following the highlighted route line.`,
        distanceMeters: Math.round(dist * 0.65),
        durationSeconds: Math.round(durationSeconds * 0.65),
      },
      {
        instruction: `Turn into the neighborhood lane: ${spot.address}.`,
        distanceMeters: Math.round(dist * 0.35),
        durationSeconds: Math.round(durationSeconds * 0.35),
      },
      {
        instruction: `Arrive at ${spot.name}.`,
        distanceMeters: 0,
        durationSeconds: 0,
      },
    ],
  };
}

export async function fetchRoute(
  origin: LatLng,
  spot: Spot,
  mode: TravelMode = 'foot',
): Promise<WalkingRoute> {
  const trafficLevel = estimateTrafficLevel();
  try {
    const profile = mode === 'driving' ? 'driving' : 'foot';
    const url = `https://router.project-osrm.org/route/v1/${profile}/${origin.lng},${origin.lat};${spot.geo.lng},${spot.geo.lat}?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('OSRM unavailable');
    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route) throw new Error('No route found');

    const coordinates: [number, number][] = route.geometry.coordinates.map(
      ([lng, lat]: [number, number]) => [lat, lng],
    );

    const distanceMeters = Math.round(route.distance);
    const rawDuration = Math.round(route.duration);
    const durationSeconds =
      mode === 'foot'
        ? Math.max(rawDuration, Math.round(distanceMeters / 1.35))
        : Math.round(rawDuration * trafficMultiplier(trafficLevel));

    const steps = (route.legs?.[0]?.steps ?? [])
      .filter(
        (step: { distance?: number }) =>
          (step.distance ?? 0) > 0 || step === route.legs[0].steps.at(-1),
      )
      .map(
        (step: {
          maneuver?: { type?: string; modifier?: string };
          name?: string;
          distance?: number;
          duration?: number;
        }) => {
          const type = step.maneuver?.type ?? 'continue';
          const mod = step.maneuver?.modifier ? ` ${step.maneuver.modifier}` : '';
          const name = step.name ? ` onto ${step.name}` : '';
          let instruction = `Continue${mod}${name}`;
          if (type === 'depart') {
            instruction = `${mode === 'driving' ? 'Start driving' : 'Start walking'}${mod}${name}`;
          }
          if (type === 'turn') instruction = `Turn${mod}${name}`;
          if (type === 'arrive') instruction = `Arrive at ${spot.shortName} (${spot.address})`;
          const stepDist = Math.round(step.distance ?? 0);
          const stepDur =
            mode === 'foot'
              ? Math.round(stepDist / 1.35)
              : Math.round((step.duration ?? 0) * trafficMultiplier(trafficLevel));
          return {
            instruction,
            distanceMeters: stepDist,
            durationSeconds: stepDur,
          };
        },
      );

    return {
      distanceMeters,
      durationSeconds,
      mode,
      trafficLevel,
      coordinates,
      steps: steps.length > 0 ? steps : buildFallbackRoute(origin, spot, mode).steps,
    };
  } catch {
    return buildFallbackRoute(origin, spot, mode);
  }
}

export const fetchWalkingRoute = (origin: LatLng, spot: Spot) => fetchRoute(origin, spot, 'foot');
