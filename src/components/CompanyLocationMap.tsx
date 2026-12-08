import { useCallback, useMemo, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import {
  ExternalLink,
  Layers,
  MapPin,
  Minus,
  Navigation,
  Plus,
} from 'lucide-react';

interface CompanyLocationMapProps {
  lat?: number;
  lng?: number;
  plusCode?: string;
  addressLabel?: string;
  language: 'am' | 'en';
  compact?: boolean;
}

const DEFAULT_LAT = 9.0319;
const DEFAULT_LNG = 38.7324;
const DEFAULT_PLUS_CODE = '2PJJ+GXC, Addis Ababa, Ethiopia';

export function CompanyLocationMap({
  lat = DEFAULT_LAT,
  lng = DEFAULT_LNG,
  plusCode = DEFAULT_PLUS_CODE,
  addressLabel,
  language,
  compact = false,
}: CompanyLocationMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const center = useMemo(
    () => ({
      lat: Number.isFinite(lat) ? lat : DEFAULT_LAT,
      lng: Number.isFinite(lng) ? lng : DEFAULT_LNG,
    }),
    [lat, lng],
  );

  const [zoom, setZoom] = useState(16);
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'satellite'>('roadmap');
  const [infoOpen, setInfoOpen] = useState(false);
  const [markerRef, marker] = useAdvancedMarkerRef();

  const resolvedAddress =
    addressLabel ||
    (language === 'am'
      ? 'ዋይ.ዜድ (Y.Z) ሕንፃ፣ ቢሮ ቁጥር 200፣ ሰባተኛ፣ መርካቶ፣ አዲስ አበባ፣ ኢትዮጵያ'
      : 'Y.Z Building, Office No. 200, Sebategna, Merkato, Addis Ababa, Ethiopia');

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${center.lat},${center.lng}`,
  )}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${center.lat},${center.lng}`,
  )}`;

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(20, z + 1));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(10, z - 1));
  }, []);

  const heightClass = compact
    ? 'h-[300px] sm:h-[340px]'
    : 'h-[360px] sm:h-[420px]';

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-900">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/70">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-green-600/15 text-brand-green-700 dark:bg-brand-green-500/20 dark:text-brand-green-400">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-navy-900 dark:text-white">
              AFRICANS CHEMICAL — Office No. 200
            </p>
            <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {plusCode}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {apiKey && (
            <>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setMapTypeId('roadmap')}
                  className={`inline-flex min-h-[30px] items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors ${
                    mapTypeId === 'roadmap'
                      ? 'bg-navy-900 text-white dark:bg-brand-green-600'
                      : 'text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  <span>{language === 'am' ? 'መደበኛ' : 'Normal'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMapTypeId('satellite')}
                  className={`inline-flex min-h-[30px] items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors ${
                    mapTypeId === 'satellite'
                      ? 'bg-navy-900 text-white dark:bg-brand-green-600'
                      : 'text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <span>{language === 'am' ? 'ሳተላይት' : 'Satellite'}</span>
                </button>
              </div>

              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="Zoom out"
                  className="inline-flex h-8 w-8 items-center justify-center text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="border-x border-slate-200 px-2 font-mono text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  {zoom}x
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="Zoom in"
                  className="inline-flex h-8 w-8 items-center justify-center text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Interactive Map Canvas */}
      <div className={`relative w-full bg-slate-100 dark:bg-slate-800 ${heightClass}`}>
        {apiKey ? (
          <APIProvider apiKey={apiKey} libraries={['marker']}>
            <GoogleMap
              center={center}
              zoom={zoom}
              mapTypeId={mapTypeId}
              mapId="DEMO_MAP_ID"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              disableDefaultUI={false}
              mapTypeControl={false}
              zoomControl={false}
              streetViewControl={false}
              fullscreenControl={true}
              onZoomChanged={(ev) => {
                if (typeof ev.detail.zoom === 'number') {
                  setZoom(Math.round(ev.detail.zoom));
                }
              }}
              className="h-full w-full"
            >
              <AdvancedMarker
                ref={markerRef}
                position={center}
                title="AFRICANS CHEMICAL — Y.Z Building, Office No. 200"
                onClick={() => setInfoOpen((prev) => !prev)}
              >
                <Pin
                  background="#082152"
                  borderColor="#16A34A"
                  glyphColor="#ffffff"
                />
              </AdvancedMarker>

              {infoOpen && marker && (
                <InfoWindow
                  anchor={marker}
                  onCloseClick={() => setInfoOpen(false)}
                >
                  <div className="max-w-[230px] p-1 text-slate-900">
                    <p className="font-display text-sm font-bold text-navy-900">
                      AFRICANS CHEMICAL
                    </p>
                    <p className="mt-1 text-xs leading-snug text-slate-700">
                      {resolvedAddress}
                    </p>
                    <p className="mt-1 font-mono text-[11px] font-semibold text-brand-green-700">
                      {plusCode}
                    </p>
                  </div>
                </InfoWindow>
              )}
            </GoogleMap>
          </APIProvider>
        ) : (
          <iframe
            title="AFRICANS CHEMICAL Office Location Map"
            src={`https://maps.google.com/maps?q=${center.lat},${center.lng}&z=16&output=embed`}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>

      {/* Footer Info & Google Maps Deep Links */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {resolvedAddress}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-brand-green-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-green-700"
          >
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{language === 'am' ? 'አቅጣጫ ያግኙ' : 'Get Directions'}</span>
          </a>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {language === 'am' ? 'በGoogle Maps ይክፈቱ' : 'Open in Google Maps'}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
