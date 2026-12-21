import L from 'leaflet';
import { Footprints, Navigation } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useAppState } from '../context/AppStateContext';
import { PALACE_COORDS } from '../data/seed';
import { haversineMeters } from '../lib/routing';
import type { Spot } from '../types';

const ARTISAN_RADIUS_METERS = 2000;

export function MysuruMap({
  visibleSpots,
  className = '',
}: {
  visibleSpots?: Spot[];
  className?: string;
}) {
  const { spots, selectedSpotId, setSelectedSpotId, trailIds } = useAppState();
  const renderedSpots = visibleSpots ?? spots;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.CircleMarker[]>([]);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const trailLineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [PALACE_COORDS.lat, PALACE_COORDS.lng],
      zoom: 14,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 19,
      },
    ).addTo(map);

    L.tileLayer(
      'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19, opacity: 0.85 },
    ).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (trailLineRef.current) {
      trailLineRef.current.remove();
      trailLineRef.current = null;
    }

    const trailCoords = trailIds
      .map((id) => spots.find((s) => s.id === id))
      .filter((s): s is Spot => Boolean(s))
      .map((s) => [s.geo.lat, s.geo.lng] as [number, number]);

    if (trailCoords.length >= 2) {
      trailLineRef.current = L.polyline(trailCoords, {
        color: '#D98A2B',
        weight: 4,
        opacity: 0.9,
        dashArray: '2 9',
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
    }
  }, [spots, trailIds]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (radiusCircleRef.current) {
      radiusCircleRef.current.remove();
    }
    radiusCircleRef.current = L.circle([PALACE_COORDS.lat, PALACE_COORDS.lng], {
      radius: ARTISAN_RADIUS_METERS,
      color: '#C83E3B',
      weight: 1.5,
      dashArray: '6 6',
      fillColor: '#DC2626',
      fillOpacity: 0.06,
      interactive: false,
    }).addTo(map);

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = renderedSpots.map((spot) => {
      const isSelected = spot.id === selectedSpotId;
      const distMeters = haversineMeters(PALACE_COORDS, spot.geo);
      const isNearbyArtisan = spot.category === 'craft' && distMeters <= ARTISAN_RADIUS_METERS;
      const pinColor = isNearbyArtisan
        ? '#DC2626'
        : spot.status === 'open' && spot.category === 'craft'
          ? '#1E5B45'
          : spot.status === 'closed'
            ? '#78716c'
            : '#C9982E';

      const marker = L.circleMarker([spot.geo.lat, spot.geo.lng], {
        radius: isSelected ? 11 : isNearbyArtisan ? 9.5 : 8,
        fillColor: isSelected ? '#B8893B' : pinColor,
        fillOpacity: 1,
        color: isNearbyArtisan ? '#FEE2E2' : '#F4EBD9',
        weight: isNearbyArtisan ? 3.5 : 3,
        className: isSelected ? 'map-pin-pulse' : '',
      })
        .bindTooltip(
          isNearbyArtisan
            ? `${spot.shortName} · Artisan (≤ 2 km)`
            : spot.shortName,
          {
            direction: 'top',
            offset: [0, -10],
            permanent: isSelected,
          },
        )
        .on('click', () => setSelectedSpotId(spot.id))
        .addTo(map);

      return marker;
    });
  }, [renderedSpots, selectedSpotId, setSelectedSpotId]);

  return (
    <section
      className={`overflow-hidden rounded-3xl border border-border bg-card shadow-paper ${className}`}
      aria-label="Interactive old Mysuru neighborhood map"
    >
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <div>
          <p className="section-kicker text-primary">The living city</p>
          <h2 className="mt-0.5 font-display text-lg font-semibold">Old Mysuru, on foot</h2>
        </div>
        <div
          className="flex size-10 items-center justify-center rounded-full bg-emerald-soft text-live"
          title="Routes use walking and e-auto estimates"
        >
          <Navigation className="size-4" aria-hidden="true" />
        </div>
      </div>

      <div className="relative">
        <div
          ref={containerRef}
          className="block h-[310px] w-full sm:h-[350px] lg:h-[480px]"
          aria-label="Satellite view of Mysuru artisan and heritage pins"
        />

        <div className="absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-full border border-border bg-popover/95 px-3 py-2 text-[9px] font-semibold text-muted-foreground shadow-paper backdrop-blur">
          <span className="flex items-center gap-1.5 text-[#B91C1C]">
            <span className="size-2.5 rounded-full bg-[#DC2626] ring-2 ring-[#FEE2E2]" /> Artisan ≤ 2 km
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-heritage" /> Heritage &amp; eats
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/70 px-4 py-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Footprints className="size-3.5 text-live" /> Walk-first routes
        </span>
        <span className="numeric text-[#B91C1C] font-semibold">Red zone · 2 km artisan radius</span>
      </div>
    </section>
  );
}
