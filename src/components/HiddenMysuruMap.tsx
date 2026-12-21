import L from 'leaflet';
import { Compass, ExternalLink, MapPin, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { HIDDEN_GEMS, type HiddenGemItem } from '../data/hiddenGems';
import { PALACE_COORDS } from '../data/seed';
import { formatDistance } from '../lib/format';
import { haversineMeters } from '../lib/routing';

export function HiddenMysuruMap({
  onOpenGem,
}: {
  onOpenGem?: (gem: HiddenGemItem) => void;
}) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'hidden' | 'artisan'>('all');
  const [onlyOffMap, setOnlyOffMap] = useState(false);
  const [selectedGem, setSelectedGem] = useState<HiddenGemItem | null>(HIDDEN_GEMS[0]);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.CircleMarker[]>([]);

  const visibleGems = useMemo(
    () =>
      HIDDEN_GEMS.filter((g) => {
        if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
        if (onlyOffMap && !g.notOnTouristMap) return false;
        return true;
      }),
    [categoryFilter, onlyOffMap],
  );

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [PALACE_COORDS.lat, PALACE_COORDS.lng],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = visibleGems.map((gem) => {
      const isSelected = selectedGem?.id === gem.id;
      const fill = gem.category === 'artisan' ? '#713B32' : '#333D32';
      const marker = L.circleMarker([gem.lat, gem.lng], {
        radius: isSelected ? 12 : 9,
        fillColor: isSelected ? '#B8893B' : fill,
        fillOpacity: 1,
        color: '#F4EBD9',
        weight: isSelected ? 4 : 3,
        className: isSelected ? 'map-pin-pulse' : '',
      })
        .bindTooltip(`${gem.name}${gem.notOnTouristMap ? ' ★' : ''}`, {
          direction: 'top',
          offset: [0, -10],
          permanent: isSelected,
        })
        .on('click', () => {
          setSelectedGem(gem);
        })
        .addTo(map);
      return marker;
    });
  }, [visibleGems, selectedGem]);

  const nearbyCount = selectedGem
    ? HIDDEN_GEMS.filter(
        (g) =>
          g.id !== selectedGem.id &&
          haversineMeters(
            { lat: selectedGem.lat, lng: selectedGem.lng },
            { lat: g.lat, lng: g.lng },
          ) <= 2200,
      ).length
    : 0;

  return (
    <section className="overflow-hidden rounded-[28px] border border-[#D9CCB4] bg-[#EDE3D1] shadow-paper">
      <div className="border-b border-[#D9CCB4] p-5">
        <p className="section-kicker flex items-center gap-1.5 text-[#713B32]">
          <Compass className="size-3.5" /> Interactive Discovery Atlas
        </p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#211A16]">
          The Hidden Mysuru Map
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${HIDDEN_GEMS.length})` },
              { id: 'hidden', label: 'Hidden Places' },
              { id: 'artisan', label: 'Artisan Workshops' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCategoryFilter(f.id)}
              className={`pressable min-h-9 rounded-full border px-3.5 text-[11px] font-bold transition-colors ${
                categoryFilter === f.id
                  ? 'border-[#211A16] bg-[#211A16] text-[#F3EBDD]'
                  : 'border-[#D2C3A8] bg-[#F8F2E7] text-[#5C4E43]'
              }`}
            >
              {f.label}
            </button>
          ))}

          <button
            type="button"
            aria-pressed={onlyOffMap}
            onClick={() => setOnlyOffMap((v) => !v)}
            className={`pressable inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-bold transition-colors ${
              onlyOffMap
                ? 'border-[#B58B50] bg-[#B58B50] text-[#211A16]'
                : 'border-[#B58B50]/60 bg-[#F8F2E7] text-[#713B32]'
            }`}
          >
            <Sparkles className="size-3" /> Not on the Tourist Map
          </button>
        </div>
      </div>

      <div className="relative">
        <div ref={containerRef} className="h-[340px] w-full sm:h-[400px]" />

        <div className="absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-full border border-[#D9CCB4] bg-[#F8F2E7]/95 px-3 py-1.5 text-[9px] font-bold text-[#211A16] shadow-paper backdrop-blur">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#333D32]" /> Hidden place
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#713B32]" /> Artisan workshop
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#B58B50]" /> Selected
          </span>
        </div>
      </div>

      {selectedGem && (
        <div className="border-t border-[#D9CCB4] bg-[#F8F2E7] p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className={`relative h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br ${selectedGem.fallbackGradient} sm:h-auto sm:w-40`}>
              <img
                src={selectedGem.imageUrl}
                alt={selectedGem.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              {selectedGem.notOnTouristMap && (
                <span className="absolute left-2 top-2 rounded-full bg-[#211A16]/90 px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wider text-[#B58B50]">
                  Off the map
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#713B32]">
                    {selectedGem.category === 'artisan' ? 'Artisan Workshop' : 'Hidden Place'} ·{' '}
                    {formatDistance(
                      haversineMeters(PALACE_COORDS, { lat: selectedGem.lat, lng: selectedGem.lng }),
                    )}{' '}
                    from Palace
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#211A16]">
                    {selectedGem.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedGem(null)}
                  aria-label="Close discovery card"
                  className="flex size-8 items-center justify-center rounded-full text-[#5C4E43] hover:bg-[#EDE3D1]"
                >
                  <X className="size-4" />
                </button>
              </div>

              <p className="mt-1.5 text-xs leading-5 text-[#5C4E43]">{selectedGem.story}</p>
              <p className="mt-2 font-display text-xs italic text-[#713B32]">
                {selectedGem.residentNote}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedGem.lat},${selectedGem.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="magnetic-btn inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#211A16] px-3.5 text-[10px] font-bold text-[#F3EBDD]"
                >
                  <ExternalLink className="size-3 text-[#B58B50]" /> Directions
                </a>
                {onOpenGem && (
                  <button
                    type="button"
                    onClick={() => onOpenGem(selectedGem)}
                    className="magnetic-btn inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#B58B50] bg-[#B58B50]/15 px-3.5 text-[10px] font-bold text-[#211A16]"
                  >
                    <MapPin className="size-3 text-[#713B32]" /> Story &amp; Location QR
                  </button>
                )}
                <span className="text-[10px] font-semibold text-[#333D32]">
                  {nearbyCount} nearby {nearbyCount === 1 ? 'discovery' : 'discoveries'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
