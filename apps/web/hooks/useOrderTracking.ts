'use client';

import { apiGet } from '@/lib/api';
import type { GpsPing } from '@jhilko/shared';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { useSocket } from './useSocket';

interface TrackingData {
  location: GpsPing | null;
  etaMinutes: number | null;
  status: string;
  recipient: { lat: number; lng: number } | null;
  partner: {
    id: string;
    name: string;
    profilePhoto: string | null;
    avgRating: number;
    maskedPhone: string;
  } | null;
}

export function useOrderTracking(orderId: string, guestPhone?: string) {
  const [liveLocation, setLiveLocation] = useState<GpsPing | null>(null);

  const { data, refetch, isPending } = useQuery({
    queryKey: ['order-tracking', orderId, guestPhone],
    refetchInterval: 15_000,
    queryFn: async () => {
      const res = await apiGet<TrackingData>(`/orders/${orderId}/tracking`, {
        phone: guestPhone,
      });
      return res.data!;
    },
  });

  const onLocationUpdate = useCallback(
    (ping: { lat: number; lng: number; timestamp: number }) => {
      setLiveLocation({
        lat: ping.lat,
        lng: ping.lng,
        timestamp: ping.timestamp,
      });
    },
    [],
  );

  const { connected, joinOrder } = useSocket({
    enabled: !!orderId,
    onLocationUpdate: (payload) => {
      if (payload.orderId === orderId) onLocationUpdate(payload);
    },
  });

  useEffect(() => {
    if (orderId) joinOrder(orderId, guestPhone);
  }, [orderId, guestPhone, joinOrder]);

  const location = liveLocation ?? data?.location ?? null;

  return {
    tracking: data,
    location,
    etaMinutes: data?.etaMinutes ?? null,
    partner: data?.partner ?? null,
    recipient: data?.recipient ?? null,
    connected,
    isPending,
    refetch,
  };
}
