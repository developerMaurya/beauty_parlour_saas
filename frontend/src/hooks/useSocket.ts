'use client';

import { useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import { DEFAULT_TENANT_SLUG } from '@/lib/api';

export function useSocket(
  onQueueUpdate?: (payload: unknown) => void,
  onNotification?: (payload: unknown) => void,
) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const origin = process.env.NEXT_PUBLIC_BACKEND_ORIGIN || 'http://localhost:5000';
    const socket = io(`${origin}/realtime`, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_tenant', { tenantSlug: DEFAULT_TENANT_SLUG });
    });

    if (onQueueUpdate) {
      socket.on('queue:updated', onQueueUpdate);
    }
    if (onNotification) {
      socket.on('notification:new', onNotification);
    }

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [onQueueUpdate, onNotification]);

  return socketRef;
}

