'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import type { Order } from '@/lib/types';

const POLL_INTERVAL_MS = 15000;

/** Unpaid, released takeaway orders, oldest first; refetched whenever `refreshKey` changes. */
export function useOpenTakeawayOrders(enabled: boolean, refreshKey: number): Order[] {
  const [orders, setOrders] = useState<Order[]>([]);
  const requestSequenceRef = useRef(0);

  const fetchOrders = useCallback(() => {
    const sequence = ++requestSequenceRef.current;
    return api
      .get('/orders', { params: { view: 'unpaid', type: 'takeaway', per_page: '100' } })
      .then(({ data }) => {
        if (sequence !== requestSequenceRef.current) return;
        const list: Order[] = Array.isArray(data?.orders) ? data.orders : [];
        setOrders(
          list
            .filter((o) => o.status !== 'cancelled' && o.release_status !== 'scheduled')
            .sort((a, b) => a.created_at.localeCompare(b.created_at)),
        );
      })
      .catch(() => {
        /* keep the last known list while offline or on transient errors */
      });
  }, []);

  useEffect(() => {
    if (!enabled) return;
    void fetchOrders();
  }, [enabled, fetchOrders, refreshKey]);

  useEffect(() => {
    if (!enabled) return;
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') void fetchOrders();
    }, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [enabled, fetchOrders]);

  return enabled ? orders : [];
}
