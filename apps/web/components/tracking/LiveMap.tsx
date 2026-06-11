'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import type { GpsPing } from '@jhilko/shared';
import { useEffect, useRef } from 'react';

interface LiveMapProps {
  partnerLocation: GpsPing | null;
  recipientLocation: { lat: number; lng: number } | null;
  className?: string;
}

export function LiveMap({
  partnerLocation,
  recipientLocation,
  className = 'h-64 w-full rounded-2xl overflow-hidden',
}: LiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<{
    remove: () => void;
    getSource: (id: string) => unknown;
    addSource: (id: string, src: object) => void;
    addLayer: (layer: object) => void;
    getLayer: (id: string) => unknown;
    setLayoutProperty: (id: string, prop: string, val: unknown) => void;
    easeTo: (opts: object) => void;
  } | null>(null);
  const partnerMarker = useRef<{ lat: number; lng: number } | null>(null);
  const token = process.env.NEXT_PUBLIC_BAATO_ACCESS_TOKEN;

  useEffect(() => {
    if (!mapRef.current || !token) return;

    let cancelled = false;

    void import('maplibre-gl').then((maplibregl) => {
      if (cancelled || !mapRef.current) return;

      const centerLng = recipientLocation?.lng ?? partnerLocation?.lng ?? 83.45;
      const centerLat = recipientLocation?.lat ?? partnerLocation?.lat ?? 27.7;

      const map = new maplibregl.Map({
        container: mapRef.current,
        style: `https://api.baato.io/api/v1/styles/outdoors?key=${token}`,
        center: [centerLng, centerLat],
        zoom: 14,
      });

      map.on('load', () => {
        map.addSource('partner', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'Point',
              coordinates: [centerLng, centerLat],
            },
          },
        });
        map.addLayer({
          id: 'partner-pin',
          type: 'circle',
          source: 'partner',
          paint: {
            'circle-radius': 10,
            'circle-color': '#FF4D6D',
            'circle-stroke-width': 3,
            'circle-stroke-color': '#fff',
          },
        });

        if (recipientLocation) {
          map.addSource('recipient', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'Point',
                coordinates: [recipientLocation.lng, recipientLocation.lat],
              },
            },
          });
          map.addLayer({
            id: 'recipient-pin',
            type: 'circle',
            source: 'recipient',
            paint: {
              'circle-radius': 8,
              'circle-color': '#7B2FBE',
              'circle-stroke-width': 2,
              'circle-stroke-color': '#fff',
            },
          });
        }
      });

      mapInstance.current = map as typeof mapInstance.current;
    });

    return () => {
      cancelled = true;
      mapInstance.current?.remove();
      mapInstance.current = null;
    };
  }, [token, recipientLocation, partnerLocation]);

  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !partnerLocation) return;

    const prev = partnerMarker.current;
    const next = { lat: partnerLocation.lat, lng: partnerLocation.lng };

    if (prev) {
      const steps = 20;
      let step = 0;
      const id = setInterval(() => {
        step += 1;
        const t = step / steps;
        const lat = prev.lat + (next.lat - prev.lat) * t;
        const lng = prev.lng + (next.lng - prev.lng) * t;
        const source = map.getSource('partner') as {
          setData: (d: object) => void;
        } | null;
        source?.setData({
          type: 'Feature',
          properties: {},
          geometry: { type: 'Point', coordinates: [lng, lat] },
        });
        if (step >= steps) clearInterval(id);
      }, 50);
      partnerMarker.current = next;
      return () => clearInterval(id);
    }

    partnerMarker.current = next;
    const source = map.getSource('partner') as { setData: (d: object) => void } | null;
    source?.setData({
      type: 'Feature',
      properties: {},
      geometry: { type: 'Point', coordinates: [next.lng, next.lat] },
    });
    map.easeTo({ center: [next.lng, next.lat], duration: 800 });
  }, [partnerLocation]);

  if (!token) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100 text-sm text-text-muted`}>
        Map unavailable — add Baato token
      </div>
    );
  }

  return <div ref={mapRef} className={className} />;
}
