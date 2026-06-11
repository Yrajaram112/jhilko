'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import { useCallback, useEffect, useRef, useState } from 'react';

interface LocationPickerProps {
  address: string;
  landmark: string;
  lat?: number;
  lng?: number;
  onAddressChange: (v: string) => void;
  onLandmarkChange: (v: string) => void;
  onCoordsChange: (lat: number, lng: number) => void;
}

interface BaatoPlace {
  name: string;
  address: string;
  lat: number;
  lon: number;
}

export function LocationPicker({
  address,
  landmark,
  lat,
  lng,
  onAddressChange,
  onLandmarkChange,
  onCoordsChange,
}: LocationPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<{ remove: () => void } | null>(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<BaatoPlace[]>([]);
  const token = process.env.NEXT_PUBLIC_BAATO_ACCESS_TOKEN;

  const searchPlaces = useCallback(
    async (q: string) => {
      if (!token || q.length < 2) {
        setSuggestions([]);
        return;
      }
      const res = await fetch(
        `https://api.baato.io/api/v1/search?q=${encodeURIComponent(q)}&key=${token}`,
      );
      const json = (await res.json()) as { data?: BaatoPlace[] };
      setSuggestions(json.data ?? []);
    },
    [token],
  );

  useEffect(() => {
    const t = setTimeout(() => void searchPlaces(query), 300);
    return () => clearTimeout(t);
  }, [query, searchPlaces]);

  useEffect(() => {
    if (!mapRef.current || !token) return;

    let cancelled = false;

    void import('maplibre-gl').then((maplibregl) => {
      if (cancelled || !mapRef.current) return;

      const centerLng = lng ?? 83.45;
      const centerLat = lat ?? 27.7;

      const map = new maplibregl.Map({
        container: mapRef.current,
        style: `https://api.baato.io/api/v1/styles/outdoors?key=${token}`,
        center: [centerLng, centerLat],
        zoom: 13,
      });

      map.on('click', (e) => {
        onCoordsChange(e.lngLat.lat, e.lngLat.lng);
      });

      mapInstance.current = map;
    });

    return () => {
      cancelled = true;
      mapInstance.current?.remove();
      mapInstance.current = null;
    };
  }, [token, lat, lng, onCoordsChange]);

  return (
    <div className="space-y-3">
      {token ? (
        <>
          <input
            type="search"
            placeholder="Search landmark or area (Baato)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-2xl border border-gray-200 px-4 py-2.5"
          />
          {suggestions.length > 0 && (
            <ul className="rounded-2xl border border-gray-100 bg-white shadow-sm">
              {suggestions.slice(0, 5).map((s) => (
                <li key={`${s.lat}-${s.lon}`}>
                  <button
                    type="button"
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50"
                    onClick={() => {
                      onAddressChange(s.address || s.name);
                      onCoordsChange(s.lat, s.lon);
                      setQuery('');
                      setSuggestions([]);
                    }}
                  >
                    <span className="font-medium">{s.name}</span>
                    <span className="block text-text-muted">{s.address}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div
            ref={mapRef}
            className="h-48 w-full overflow-hidden rounded-2xl border border-gray-200"
          />
        </>
      ) : (
        <p className="text-sm text-text-muted">
          Map search unavailable — enter address and landmark below.
        </p>
      )}

      <textarea
        placeholder="Full delivery address *"
        value={address}
        onChange={(e) => onAddressChange(e.target.value)}
        rows={3}
        className="w-full rounded-2xl border border-gray-200 px-4 py-2.5"
      />
      <input
        type="text"
        placeholder="Nearby landmark (temple, shop, galli...)"
        value={landmark}
        onChange={(e) => onLandmarkChange(e.target.value)}
        className="w-full rounded-2xl border border-gray-200 px-4 py-2.5"
      />
    </div>
  );
}
