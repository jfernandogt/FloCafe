import type { Order } from './types';

/** Display name for a takeaway order: customer name, else phone, else the given fallback. */
export function takeawayOrderTitle(order: Order, fallback: string): string {
  return order.customer?.name?.trim() || order.customer?.phone?.trim() || fallback;
}

/** Remaining balance across payable bills, or the order total before any bill exists. */
export function takeawayOutstandingAmount(order: Order): number {
  const bills =
    order.bills && order.bills.length > 0 ? order.bills : order.bill ? [order.bill] : [];
  const payable = bills.filter(
    (b) => b.payment_status === 'unpaid' || b.payment_status === 'partial',
  );
  if (payable.length > 0) return payable.reduce((sum, b) => sum + Number(b.balance || 0), 0);
  return Number(order.total || 0);
}
