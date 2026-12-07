import type { Order } from './types';

/** Order types whose unpaid orders stay open on the POS like a table's check. */
export const OPEN_ORDER_TYPES = ['takeaway', 'delivery'] as const;
export type OpenOrderType = (typeof OPEN_ORDER_TYPES)[number];

export function isOpenOrderType(type: string | null | undefined): type is OpenOrderType {
  return (OPEN_ORDER_TYPES as readonly string[]).includes(type ?? '');
}

/** Display name for an open order: customer name, else phone, else the given fallback. */
export function openOrderTitle(order: Order, fallback: string): string {
  return order.customer?.name?.trim() || order.customer?.phone?.trim() || fallback;
}

/** Remaining balance across payable bills, or the order total before any bill exists. */
export function openOrderOutstandingAmount(order: Order): number {
  const bills =
    order.bills && order.bills.length > 0 ? order.bills : order.bill ? [order.bill] : [];
  const payable = bills.filter(
    (b) => b.payment_status === 'unpaid' || b.payment_status === 'partial',
  );
  if (payable.length > 0) return payable.reduce((sum, b) => sum + Number(b.balance || 0), 0);
  return Number(order.total || 0);
}
