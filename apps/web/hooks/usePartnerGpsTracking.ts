'use client';

import { usePartnerStore } from '@/stores/partnerStore';
import { useEffect, useRef } from 'react';
import { useSocket } from '@/hooks/useSocket';

/** Emit partner GPS every 20s while delivering. */
export function usePartnerGpsTracking(
  activeOrderId: string | null,
  enabled: boolean,
) {
  const { accessToken } = usePartnerStore();
  const watchId = useRef<number | null>(null);
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null);

  const { emitLocation, connected } = useSocket({ enabled: enabled && !!accessToken });

  useEffect(() => {
    if (!enabled || !activeOrderId || !accessToken) return;

    if ('wakeLock' in navigator) {
      void navigator.wakeLock
        .request('screen')
        .then((lock) => {
          wakeLock.current = lock;
        })
        .catch(() => undefined);
    }

    if (!navigator.geolocation) return;

    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        emitLocation(activeOrderId, pos.coords.latitude, pos.coords.longitude);
      },
      () => undefined,
      { enableHighAccuracy: true, maximumAge: 15_000, timeout: 20_000 },
    );

    return () => {
      if (watchId.current != null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
      void wakeLock.current?.release();
      wakeLock.current = null;
    };
  }, [activeOrderId, enabled, accessToken, emitLocation]);

  return { gpsConnected: connected };
}
