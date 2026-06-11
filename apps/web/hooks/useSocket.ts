'use client';

import { getAccessToken } from '@/lib/api';
import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

interface UseSocketOptions {
  enabled?: boolean;
  onLocationUpdate?: (data: {
    orderId: string;
    lat: number;
    lng: number;
    timestamp: number;
  }) => void;
}

export function useSocket(options: UseSocketOptions = {}) {
  const { enabled = true, onLocationUpdate } = options;
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const onLocationRef = useRef(onLocationUpdate);

  useEffect(() => {
    onLocationRef.current = onLocationUpdate;
  }, [onLocationUpdate]);

  useEffect(() => {
    if (!enabled) return;

    const token = getAccessToken();
    const socket = io(`${API_URL}/tracking`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('location_update', (data) => {
      onLocationRef.current?.(data);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [enabled]);

  const joinOrder = useCallback(
    (orderId: string, guestPhone?: string) => {
      socketRef.current?.emit('join_order', { orderId, guestPhone });
    },
    [],
  );

  const emitLocation = useCallback(
    (orderId: string, lat: number, lng: number) => {
      socketRef.current?.emit('location_update', { orderId, lat, lng });
    },
    [],
  );

  return { connected, joinOrder, emitLocation, socket: socketRef };
}
