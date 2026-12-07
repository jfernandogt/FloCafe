'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import type { OpenOrderType } from '@/lib/open-orders';
import type { Order } from '@/lib/types';

const POLL_INTERVAL_MS = 15000;

/** Unpaid, released orders of `type` (none when null), oldest first; refetched whenever `refreshKey` changes. */
export function useOpenOrders(type: OpenOrderType | null, refreshKey: number): Order[] {
  const [state, setState] = useState<{ type: OpenOrderType | null; orders: Order[] }>({
    type: null,
    orders: [],
  });
  const requestSequenceRef = useRef(0);
  const active = type !== null;

  const fetchOrders = useCallback(() => {
    if (type === null) return Promise.resolve();
    const sequence = ++requestSequenceRef.current;
    return api
      .get('/orders', { params: { view: 'unpaid', type, per_page: '100' } })
      .then(({ data }) => {
        if (sequence !== requestSequenceRef.current) return;
        const list: Order[] = Array.isArray(data?.orders) ? data.orders : [];
        setState({
          type,
          orders: list
            .filter((o) => o.status !== 'cancelled' && o.release_status !== 'scheduled')
            .sort((a, b) => a.created_at.localeCompare(b.created_at)),
        });
      })
      .catch(() => {
        /* keep the last known list while offline or on transient errors */
      });
  }, [type]);

  useEffect(() => {
    if (!active) return;
    void fetchOrders();
  }, [active, fetchOrders, refreshKey]);

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') void fetchOrders();
    }, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [active, fetchOrders]);

  return active && state.type === type ? state.orders : [];
}
