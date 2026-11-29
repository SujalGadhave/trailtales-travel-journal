import React, { useCallback, useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { AlertTriangle, Compass, MapPin, RefreshCw, X } from 'lucide-react';
import type { Memory } from '../../types';
import { cn, truncate } from '../../lib/utils';
import MapFallback from './MapFallback';

// Fix default marker icon paths for bundled environments
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

export interface TravelMapProps {
  memories: Memory[];
  onMarkerClick?: (memory: Memory) => void;
  className?: string;
}

type MappableMemory = Memory & { lat: number; lng: number };

function isMappableMemory(memory: Memory): memory is MappableMemory {
  return (
    typeof memory.lat === 'number' &&
    typeof memory.lng === 'number' &&
    Number.isFinite(memory.lat) &&
    Number.isFinite(memory.lng)
  );
}

function createEditorialPinIcon(index: number): L.DivIcon {
  const label = index + 1;
  return L.divIcon({
    className: 'trailtales-custom-marker',
    html: `
      <div style="width:34px;height:42px;display:flex;align-items:flex-start;justify-content:center;padding-top:2px;">
        <div style="
          width:32px;
          height:32px;
          border-radius:9999px 9999px 9999px 4px;
          transform:rotate(-45deg);
          background:linear-gradient(135deg,#526B50 0%,#B86F4B 100%);
          border:2.5px solid #F1E9D9;
          box-shadow:0 6px 14px rgba(41,44,37,0.35);
          display:flex;
          align-items:center;
          justify-content:center;
        ">
          <span style="
            transform:rotate(45deg);
            color:#F1E9D9;
            font-family:Inter,system-ui,sans-serif;
            font-size:11px;
            font-weight:700;
            line-height:1;
          ">${label}</span>
        </div>
      </div>
    `,
    iconSize: [34, 42],
    iconAnchor: [17, 42],
    popupAnchor: [0, -44],
  });
}

interface FitBoundsControllerProps {
  memories: MappableMemory[];
}

function FitBoundsController({ memories }: FitBoundsControllerProps) {
  const map = useMap();

  useEffect(() => {
    let active = true;
    const container = map.getContainer();
    const safeInvalidate = () => {
      if (!active) return;
      const internal = map as unknown as { _mapPane?: HTMLElement; _loaded?: boolean };
      if (internal._mapPane && internal._loaded) {
        map.invalidateSize({ animate: false });
      }
    };

    const timer = window.setTimeout(safeInvalidate, 250);

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(safeInvalidate);
      resizeObserver.observe(container);
    }

    return () => {
      active = false;
      window.clearTimeout(timer);
      resizeObserver?.disconnect();
    };
  }, [map]);

  useEffect(() => {
    if (memories.length === 0) return;
    const internal = map as unknown as { _mapPane?: HTMLElement };
    if (!internal._mapPane) return;

    if (memories.length === 1) {
      map.setView([memories[0].lat, memories[0].lng], 12, { animate: false });
    } else {
      const bounds = L.latLngBounds(
        memories.map((m) => [m.lat, m.lng] as [number, number])
      );
      map.fitBounds(bounds, {
        padding: [48, 48],
        maxZoom: 14,
        animate: false,
      });
    }
  }, [map, memories]);

  return null;
}

interface MapErrorBoundaryProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
}

interface MapErrorBoundaryState {
  hasError: boolean;
}

class MapErrorBoundary extends React.Component<
  MapErrorBoundaryProps,
  MapErrorBoundaryState
> {
  constructor(props: MapErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): MapErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function TravelMap({
  memories,
  onMarkerClick,
  className,
}: TravelMapProps) {
  const mappableMemories = useMemo(
    () => memories.filter(isMappableMemory),
    [memories]
  );

  const [tileErrorCount, setTileErrorCount] = useState(0);
  const [tileLoadCount, setTileLoadCount] = useState(0);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mapKey, setMapKey] = useState(0);

  const hasTotalTileFailure = tileErrorCount >= 4 && tileLoadCount === 0;
  const hasPartialTileFailure =
    tileErrorCount > 0 && tileLoadCount > 0 && !bannerDismissed;

  const handleTileLoad = useCallback(() => {
    setTileLoadCount((prev) => prev + 1);
  }, []);

  const handleTileError = useCallback(() => {
    setTileErrorCount((prev) => prev + 1);
  }, []);

  const handleRetryMap = useCallback(() => {
    setTileErrorCount(0);
    setTileLoadCount(0);
    setBannerDismissed(false);
    setMapKey((prev) => prev + 1);
  }, []);

  const initialCenter = useMemo<[number, number]>(() => {
    if (mappableMemories.length === 0) return [26.18, 91.74];
    const avgLat =
      mappableMemories.reduce((sum, m) => sum + m.lat, 0) /
      mappableMemories.length;
    const avgLng =
      mappableMemories.reduce((sum, m) => sum + m.lng, 0) /
      mappableMemories.length;
    return [avgLat, avgLng];
  }, [mappableMemories]);

  if (mappableMemories.length === 0) {
    return (
      <MapFallback
        memories={memories}
        reason="None of the current memories include latitude and longitude coordinates yet."
        className={className}
      />
    );
  }

  if (hasTotalTileFailure) {
    return (
      <MapFallback
        memories={memories}
        reason="Map tiles could not be loaded. Check your connection or retry loading the interactive map."
        onRetry={handleRetryMap}
        className={className}
      />
    );
  }

  return (
    <MapErrorBoundary
      fallback={
        <MapFallback
          memories={memories}
          reason="The interactive map encountered a rendering issue."
          onRetry={handleRetryMap}
          className={className}
        />
      }
    >
      <div
        className={cn(
          'relative w-full h-[360px] sm:h-[440px] md:h-[520px] lg:h-[600px] rounded-3xl overflow-hidden',
          'border border-charcoal/10 dark:border-cream/15 shadow-lg shadow-charcoal/5 dark:shadow-black/30',
          'bg-cream-dark/40 dark:bg-charcoal/90',
          className
        )}
      >
      {/* Top-left editorial badge */}
      <div className="pointer-events-none absolute top-3 left-3 z-[400] flex items-center gap-2 rounded-2xl bg-cream/90 dark:bg-charcoal/90 backdrop-blur-md px-3.5 py-2 border border-charcoal/10 dark:border-cream/15 shadow-sm">
        <Compass className="w-4 h-4 text-forest dark:text-mustard shrink-0" />
        <span className="text-xs sm:text-sm font-sans font-medium text-charcoal dark:text-cream">
          {mappableMemories.length}{' '}
          {mappableMemories.length === 1 ? 'Pinned Stop' : 'Pinned Stops'}
        </span>
      </div>

      {/* Partial tile failure warning banner */}
      {hasPartialTileFailure && (
        <div
          role="status"
          className="absolute top-3 right-3 z-[400] max-w-xs flex items-center gap-2.5 rounded-2xl bg-mustard/95 dark:bg-charcoal/95 text-charcoal dark:text-cream px-3.5 py-2 border border-charcoal/15 dark:border-mustard/40 shadow-md backdrop-blur-md"
        >
          <AlertTriangle className="w-4 h-4 text-terracotta dark:text-mustard shrink-0" />
          <span className="text-xs font-sans leading-snug">
            Some map tiles failed to load.
          </span>
          <button
            type="button"
            onClick={handleRetryMap}
            aria-label="Reload map tiles"
            className="p-1 rounded-lg hover:bg-charcoal/10 dark:hover:bg-cream/10 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss tile warning"
            className="p-1 rounded-lg hover:bg-charcoal/10 dark:hover:bg-cream/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <MapContainer
        key={mapKey}
        center={initialCenter}
        zoom={10}
        scrollWheelZoom={true}
        className="w-full h-full z-0"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          eventHandlers={{
            tileload: handleTileLoad,
            tileerror: handleTileError,
          }}
        />

        <FitBoundsController memories={mappableMemories} />

        {mappableMemories.map((memory, index) => (
          <Marker
            key={memory.id}
            position={[memory.lat, memory.lng]}
            icon={createEditorialPinIcon(index)}
            eventHandlers={{
              click: () => {
                onMarkerClick?.(memory);
              },
            }}
          >
            <Popup className="trailtales-popup" maxWidth={280} minWidth={220}>
              <div className="p-4 bg-white dark:bg-charcoal text-charcoal dark:text-cream rounded-xl">
                {memory.dayLabel && (
                  <span className="inline-block mb-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-sans font-semibold uppercase tracking-wider bg-forest/10 text-forest dark:bg-mustard/15 dark:text-mustard">
                    {memory.dayLabel}
                  </span>
                )}

                <h3 className="font-serif text-base font-bold text-charcoal dark:text-cream leading-snug">
                  {memory.title}
                </h3>

                {memory.location && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-sans font-medium text-terracotta dark:text-terracotta-light">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{memory.location}</span>
                  </p>
                )}

                {memory.description && (
                  <p className="mt-2 text-xs font-sans text-charcoal/75 dark:text-cream/75 leading-relaxed">
                    {truncate(memory.description, 120)}
                  </p>
                )}

                {onMarkerClick && (
                  <button
                    type="button"
                    onClick={() => onMarkerClick(memory)}
                    className="mt-3 w-full py-1.5 px-3 rounded-lg bg-forest text-cream text-xs font-sans font-medium hover:bg-forest-light transition-colors"
                  >
                    Read Memory
                  </button>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      </div>
    </MapErrorBoundary>
  );
}
