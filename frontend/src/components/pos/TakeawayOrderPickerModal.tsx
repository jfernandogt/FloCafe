'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'use-intl';
import { Ltr } from '@/components/layout/Ltr';
import { TableTurnoverBadge } from '@/components/tables/TableTurnoverBadge';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';
import { takeawayOrderTitle, takeawayOutstandingAmount } from '@/lib/takeaway-orders';
import type { Order } from '@/lib/types';

interface Props {
  orders: Order[];
  activeOrderId: number | null;
  onSelect: (order: Order) => void;
  onClose: () => void;
}

export default function TakeawayOrderPickerModal({
  orders,
  activeOrderId,
  onSelect,
  onClose,
}: Props) {
  const t = useTranslations('pos');
  const tTables = useTranslations('tables');
  const fmt = useFormatCurrency();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div
        data-testid="takeaway-order-picker"
        className="bg-card rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">{t('openTakeawayOrders')}</h2>
          <button
            onClick={onClose}
            className="touch-target rounded-full text-gray-400 hover:text-muted-foreground active:bg-muted"
            aria-label={t('close')}
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {orders.map((order) => {
            const isSelected = activeOrderId !== null && Number(order.id) === activeOrderId;
            const phone = order.customer?.phone?.trim();
            const title = takeawayOrderTitle(order, t('orderTypeTakeaway'));
            return (
              <button
                key={order.id}
                type="button"
                data-testid={`takeaway-order-card-${order.order_number}`}
                onClick={() => onSelect(order)}
                className={`min-h-28 p-3 rounded-xl border-2 text-center transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-brand bg-brand-light'
                    : 'border-sky-300 dark:border-sky-800/40 bg-sky-50 dark:bg-sky-950/40'
                }`}
              >
                <p className="font-bold text-foreground truncate">{title}</p>
                {phone && phone !== title && (
                  <p className="text-xs text-muted-foreground truncate">
                    <Ltr>{phone}</Ltr>
                  </p>
                )}
                <p className="text-xs text-sky-700 dark:text-sky-300 font-medium mt-1 break-all">
                  #<Ltr>{order.order_number}</Ltr>
                </p>
                <p className="text-sm font-semibold tabular-nums text-foreground mt-1">
                  {fmt(takeawayOutstandingAmount(order))}
                </p>
                <div className="mt-1">
                  <TableTurnoverBadge seatedAt={order.created_at} />
                </div>
              </button>
            );
          })}
        </div>

        {orders.length === 0 && (
          <p className="text-center text-muted-foreground py-8">{tTables('noActiveOrders')}</p>
        )}
      </div>
    </div>
  );
}
