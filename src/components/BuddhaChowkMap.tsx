import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { useState } from 'react';

interface BuddhaChowkMapProps {
  lat: number;
  lng: number;
  address: string;
  phone: string;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function RestaurantMarker({
  lat,
  lng,
  address,
  phone,
}: BuddhaChowkMapProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const status = useApiLoadingStatus();

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return null;
  }

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat, lng }}
        title="Bhairahawa Cafe & Thakali Restaurant"
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin
          background="#B96B3D"
          borderColor="#201B17"
          glyphColor="#F6F0E7"
          scale={1.2}
        />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          onCloseClick={() => setInfoOpen(false)}
          maxWidth={260}
        >
          <div className="p-1 text-[#201B17] font-sans">
            <p className="font-serif font-semibold text-sm">
              Bhairahawa Cafe &amp; Thakali Restaurant
            </p>
            <p className="text-xs text-[#3B332C] mt-1">{address}</p>
            <p className="text-xs text-[#B96B3D] font-medium mt-1">{phone}</p>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#201B17] underline mt-2"
            >
              Get Directions <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function BuddhaChowkMap({ lat, lng, address, phone }: BuddhaChowkMapProps) {
  const [mapError, setMapError] = useState(false);

  if (!MAPS_API_KEY || mapError) {
    return (
      <div className="w-full h-[380px] bg-[#EFE7DB] border border-[#201B17]/15 flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-8 h-8 text-[#B96B3D] mb-3" />
        <h3 className="font-serif text-xl font-semibold text-[#201B17]">
          Buddha Chowk, Bhairahawa
        </h3>
        <p className="text-sm text-[#3B332C] max-w-md mt-2">{address}</p>
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-[#B96B3D] text-white text-sm font-medium hover:bg-[#9A552D] transition-colors"
        >
          Open in Google Maps <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="w-full h-[380px] sm:h-[420px] border border-[#201B17]/15 bg-[#EFE7DB] relative overflow-hidden">
      <APIProvider
        apiKey={MAPS_API_KEY}
        libraries={['marker']}
        language="en"
        region="NP"
        onError={() => setMapError(true)}
      >
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={{ lat, lng }}
          defaultZoom={16}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <RestaurantMarker lat={lat} lng={lng} address={address} phone={phone} />
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
