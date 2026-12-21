import L from 'leaflet';
import { Car, Clock3, Crosshair, Footprints, Layers, TrafficCone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PALACE_COORDS } from '../data/seed';
import { formatDistance } from '../lib/format';
import { haversineMeters } from '../lib/routing';
import type { LatLng, Spot, TravelMode, WalkingRoute } from '../types';

const ARTISAN_RADIUS_METERS = 2000;

interface TrafficSegment {
  name: string;
  level: 'clear' | 'moderate' | 'heavy';
  points: [number, number][];
}

// Estimated congestion corridors around Mysuru Palace & craft neighborhoods
const MYSURU_TRAFFIC_SEGMENTS: TrafficSegment[] = [
  {
    name: 'Sayyaji Rao Road',
    level: 'heavy',
    points: [
      [12.3095, 76.6525],
      [12.3136, 76.6522],
      [12.3175, 76.6518],
    ],
  },
  {
    name: 'Ashoka Road (Mandi Mohalla)',
    level: 'moderate',
    points: [
      [12.3105, 76.6562],
      [12.3155, 76.6556],
      [12.3198, 76.6548],
    ],
  },
  {
    name: 'Albert Victor Road',
    level: 'moderate',
    points: [
      [12.3042, 76.6508],
      [12.3054, 76.6542],
      [12.3064, 76.6598],
    ],
  },
  {
    name: 'Irwin Road',
    level: 'heavy',
    points: [
      [12.3125, 76.6472],
      [12.3126, 76.6522],
      [12.3128, 76.6578],
    ],
  },
  {
    name: 'Chamaraja Double Road',
    level: 'clear',
    points: [
      [12.3016, 76.6475],
      [12.3018, 76.6535],
      [12.3021, 76.6602],
    ],
  },
  {
    name: 'Jhansi Lakshmibai Road',
    level: 'clear',
    points: [
      [12.2975, 76.6422],
      [12.3038, 76.6435],
      [12.3098, 76.6448],
    ],
  },
  {
    name: 'Tilak Nagar Approach',
    level: 'clear',
    points: [
      [12.3175, 76.6518],
      [12.3212, 76.6495],
      [12.3252, 76.6478],
    ],
  },
  {
    name: 'Ashokapuram Main',
    level: 'moderate',
    points: [
      [12.2952, 76.6445],
      [12.2905, 76.6422],
      [12.2864, 76.6398],
    ],
  },
];

const TRAFFIC_COLORS = {
  clear: '#22c55e',
  moderate: '#f59e0b',
  heavy: '#ef4444',
};

const USER_TRIANGLE_ICON = L.divIcon({
  className: 'user-triangle-pin-wrapper',
  iconSize: [34, 34],
  iconAnchor: [17, 20],
  tooltipAnchor: [0, -18],
  html: `
    <div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;">
      <span style="position:absolute;inset:2px;border-radius:9999px;background:rgba(92,29,36,0.22);border:1.5px solid rgba(250,246,240,0.75);"></span>
      <svg width="26" height="26" viewBox="0 0 28 28" style="position:relative;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.45));">
        <polygon points="14,3 25,24 14,19.5 3,24" fill="#5C1D24" stroke="#FAF6F0" stroke-width="2.5" stroke-linejoin="round"/>
      </svg>
    </div>
  `,
});

export function SatelliteMap({
  spots,
  selectedSpotId,
  onSelectSpot,
  userLocation,
  route,
  trailSpots,
  travelMode = 'foot',
  showTrafficControl = false,
  defaultTrafficOn = false,
  showSpotLegend = false,
  hasStartedMoving = false,
  heightClassName = 'h-[430px] sm:h-[500px]',
}: {
  spots: Spot[];
  selectedSpotId: string;
  onSelectSpot: (id: string) => void;
  userLocation?: LatLng | null;
  route?: WalkingRoute | null;
  trailSpots?: Spot[];
  travelMode?: TravelMode;
  showTrafficControl?: boolean;
  defaultTrafficOn?: boolean;
  showSpotLegend?: boolean;
  hasStartedMoving?: boolean;
  heightClassName?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const labelLayerRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<L.CircleMarker[]>([]);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const trailLineRef = useRef<L.Polyline | null>(null);
  const trafficLinesRef = useRef<L.Polyline[]>([]);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const routeHaloRef = useRef<L.Polyline | null>(null);
  const [layerMode, setLayerMode] = useState<'satellite' | 'street'>('satellite');
  const [showTraffic, setShowTraffic] = useState<boolean>(defaultTrafficOn);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [PALACE_COORDS.lat, PALACE_COORDS.lng],
      zoom: 14,
      zoomControl: true,
    });

    tileLayerRef.current = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 19,
      },
    ).addTo(map);

    labelLayerRef.current = L.tileLayer(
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

    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current);
    if (labelLayerRef.current) map.removeLayer(labelLayerRef.current);

    if (layerMode === 'satellite') {
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: 'Tiles &copy; Esri', maxZoom: 19 },
      ).addTo(map);
      labelLayerRef.current = L.tileLayer(
        'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19, opacity: 0.85 },
      ).addTo(map);
    } else {
      tileLayerRef.current = L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        { attribution: '&copy; OpenStreetMap', maxZoom: 19 },
      ).addTo(map);
      labelLayerRef.current = null;
    }
  }, [layerMode]);

  // Dashed ochre trail polyline (used on Discover tab)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (trailLineRef.current) {
      trailLineRef.current.remove();
      trailLineRef.current = null;
    }
    if (!trailSpots || trailSpots.length < 2) return;

    trailLineRef.current = L.polyline(
      trailSpots.map((s) => [s.geo.lat, s.geo.lng] as [number, number]),
      {
        color: '#D98A2B',
        weight: 4,
        opacity: 0.9,
        dashArray: '4 10',
      },
    ).addTo(map);
  }, [trailSpots]);

  // Traffic congestion overlay — strictly hidden until traveler starts moving
  const trafficVisible = hasStartedMoving && showTraffic;

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    trafficLinesRef.current.forEach((l) => l.remove());
    trafficLinesRef.current = [];

    if (!trafficVisible) return;

    trafficLinesRef.current = MYSURU_TRAFFIC_SEGMENTS.map((seg) =>
      L.polyline(seg.points, {
        color: TRAFFIC_COLORS[seg.level],
        weight: seg.level === 'heavy' ? 7 : 5,
        opacity: 0.82,
        lineCap: 'round',
        lineJoin: 'round',
      })
        .bindTooltip(
          `${seg.name} · ${
            seg.level === 'heavy'
              ? 'Heavy traffic'
              : seg.level === 'moderate'
                ? 'Moderate traffic'
                : 'Clear road'
          }`,
          { sticky: true },
        )
        .addTo(map),
    );
  }, [trafficVisible]);

  // Destination / spot round dot pins + 2 km reddish artisan shop radius
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const anchor = userLocation ?? PALACE_COORDS;
    if (radiusCircleRef.current) {
      radiusCircleRef.current.remove();
    }
    radiusCircleRef.current = L.circle([anchor.lat, anchor.lng], {
      radius: ARTISAN_RADIUS_METERS,
      color: '#C83E3B',
      weight: 1.5,
      dashArray: '6 6',
      fillColor: '#DC2626',
      fillOpacity: 0.07,
      interactive: false,
    }).addTo(map);

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = spots.map((spot) => {
      const isSelected = spot.id === selectedSpotId;
      const distMeters = haversineMeters(anchor, spot.geo);
      const isNearbyArtisan = spot.category === 'craft' && distMeters <= ARTISAN_RADIUS_METERS;
      const color = isSelected
        ? '#C9982E'
        : isNearbyArtisan
          ? '#DC2626'
          : spot.status === 'open' && spot.category === 'craft'
            ? '#1E5B45'
            : spot.status === 'closed'
              ? '#78716c'
              : '#C9982E';

      const etaText =
        isSelected && route
          ? ` · ${Math.max(1, Math.round(route.durationSeconds / 60))} min (${formatDistance(route.distanceMeters)})`
          : isNearbyArtisan
            ? ` · Artisan (${formatDistance(distMeters)})`
            : '';

      const marker = L.circleMarker([spot.geo.lat, spot.geo.lng], {
        radius: isSelected ? 11 : isNearbyArtisan ? 9.5 : 8,
        fillColor: color,
        fillOpacity: 1,
        color: isNearbyArtisan ? '#FEE2E2' : '#F4EBD9',
        weight: isNearbyArtisan ? 3.5 : 3,
        className: isSelected ? 'map-pin-pulse' : '',
      })
        .bindTooltip(`${spot.shortName}${etaText}`, {
          direction: 'top',
          offset: [0, -10],
          permanent: Boolean(isSelected && route),
        })
        .on('click', () => onSelectSpot(spot.id))
        .addTo(map);
      return marker;
    });
  }, [spots, selectedSpotId, onSelectSpot, route, userLocation]);

  // User live location as a crisp triangle pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!userLocation) {
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
      return;
    }

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    } else {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: USER_TRIANGLE_ICON,
        zIndexOffset: 1000,
      })
        .bindTooltip('Your live location', { direction: 'top' })
        .addTo(map);
    }
  }, [userLocation]);

  // Active route line
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeHaloRef.current) {
      routeHaloRef.current.remove();
      routeHaloRef.current = null;
    }
    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }
    if (!route?.coordinates?.length) return;

    const halo = L.polyline(route.coordinates, {
      color: '#FAF6F0',
      opacity: 0.75,
      weight: 9,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    const line = L.polyline(route.coordinates, {
      color: travelMode === 'driving' ? '#245943' : '#D98A2B',
      opacity: 0.96,
      weight: 5,
      dashArray: travelMode === 'foot' ? '2 8' : undefined,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    routeHaloRef.current = halo;
    routeLineRef.current = line;
    map.fitBounds(line.getBounds(), { padding: [64, 64] });
  }, [route, travelMode]);

  const etaMinutes = route ? Math.max(1, Math.round(route.durationSeconds / 60)) : null;

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-border bg-foreground shadow-paper"
      aria-label="Interactive satellite navigation map"
    >
      <div ref={containerRef} className={`${heightClassName} w-full`} />

      {/* Top-right map controls */}
      <div className="absolute right-3 top-3 z-[400] flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setLayerMode((m) => (m === 'satellite' ? 'street' : 'satellite'))}
          aria-pressed={layerMode === 'satellite'}
          className="pressable flex min-h-10 items-center gap-1.5 rounded-full bg-background/95 px-3 text-[10px] font-extrabold text-primary shadow-paper backdrop-blur"
        >
          <Layers className="size-3.5" />
          {layerMode === 'satellite' ? 'Satellite on' : 'Street view'}
        </button>

        {showTrafficControl && hasStartedMoving && (
          <button
            type="button"
            onClick={() => setShowTraffic((v) => !v)}
            aria-pressed={showTraffic}
            className={`pressable flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[10px] font-extrabold shadow-paper backdrop-blur ${
              showTraffic
                ? 'bg-primary text-primary-foreground'
                : 'bg-background/95 text-primary'
            }`}
          >
            <TrafficCone className="size-3.5" />
            Traffic {showTraffic ? 'on' : 'off'}
          </button>
        )}

        {userLocation !== undefined && (
          <button
            type="button"
            onClick={() => {
              if (userLocation && mapRef.current) {
                mapRef.current.setView([userLocation.lat, userLocation.lng], 16, {
                  animate: true,
                });
              }
            }}
            disabled={!userLocation}
            className="pressable flex min-h-10 items-center gap-1.5 rounded-full bg-background/95 px-3 text-[10px] font-extrabold text-primary shadow-paper backdrop-blur disabled:opacity-50"
          >
            <Crosshair className="size-3.5" /> Center me
          </button>
        )}
      </div>

      {/* In-map ETA & distance overlay card */}
      {route && etaMinutes !== null && (
        <div className="absolute left-3 top-3 z-[400] max-w-[60%] rounded-2xl border border-border bg-popover/95 px-3.5 py-2.5 shadow-lifted backdrop-blur">
          <div className="flex items-center gap-2 text-primary">
            {travelMode === 'driving' ? (
              <Car className="size-4 text-live" />
            ) : (
              <Footprints className="size-4 text-heritage" />
            )}
            <span className="numeric font-display text-lg font-bold leading-none">
              {etaMinutes} min
            </span>
            <span className="numeric text-[11px] font-semibold text-muted-foreground">
              · {formatDistance(route.distanceMeters)}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground">
            <Clock3 className="size-3 text-live" />
            {travelMode === 'driving'
              ? hasStartedMoving
                ? `${
                    route.trafficLevel === 'heavy'
                      ? 'Heavy'
                      : route.trafficLevel === 'moderate'
                        ? 'Moderate'
                        : 'Light'
                  } traffic (est.)`
                : 'Traffic shows once you start moving'
              : 'Walking route'}
          </div>
        </div>
      )}

      {/* Bottom-left legend overlay */}
      {(trafficVisible || showSpotLegend) && (
        <div className="absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-full border border-border bg-popover/95 px-3 py-1.5 text-[9px] font-semibold text-muted-foreground shadow-paper backdrop-blur">
          {trafficVisible && (
            <>
              <span className="flex items-center gap-1">
                <span className="size-2 rounded-full bg-[#22c55e]" /> Clear
              </span>
              <span className="flex items-center gap-1">
                <span className="size-2 rounded-full bg-[#f59e0b]" /> Moderate
              </span>
              <span className="flex items-center gap-1">
                <span className="size-2 rounded-full bg-[#ef4444]" /> Heavy
              </span>
            </>
          )}
          {showSpotLegend && (
            <>
              <span className="flex items-center gap-1.5 text-[#B91C1C]">
                <span className="size-2.5 rounded-full bg-[#DC2626] ring-2 ring-[#FEE2E2]" /> Artisan ≤ 2 km
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-heritage" /> Heritage &amp; eats
              </span>
            </>
          )}
        </div>
      )}

      <div className="flex items-center justify-between bg-card px-4 py-3 text-[10px] font-semibold text-muted-foreground">
        <span>Drag to move · scroll or pinch to zoom · tap pins to explore</span>
        <span className="capitalize text-live">{layerMode}</span>
      </div>
    </section>
  );
}
