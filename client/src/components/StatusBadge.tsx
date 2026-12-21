import { ORDER_STATUS_META, RX_STATUS_META } from '../lib/format';
import type {
  InteractionSeverity,
  Medicine,
  OrderStatus,
  PrescriptionStatus,
} from '../types/models';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status] ?? {
    label: status,
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: 'bg-slate-400',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotColor}`} />
      {meta.label}
    </span>
  );
}

export function RxStatusBadge({ status }: { status: PrescriptionStatus }) {
  const meta = RX_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: InteractionSeverity }) {
  const isMajor = severity === 'major';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
        isMajor
          ? 'border-rose-300 bg-rose-100 text-rose-800'
          : 'border-amber-300 bg-amber-100 text-amber-800'
      }`}
    >
      {isMajor ? 'Major Risk' : 'Moderate Risk'}
    </span>
  );
}

export function StockStatusBadge({ medicine }: { medicine: Pick<Medicine, 'is_expired' | 'is_out_of_stock' | 'is_low_stock' | 'is_expiring_soon' | 'stock_qty'> }) {
  if (medicine.is_expired) {
    return (
      <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
        Expired
      </span>
    );
  }
  if (medicine.is_out_of_stock) {
    return (
      <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
        Out of Stock
      </span>
    );
  }
  if (medicine.is_low_stock) {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
        Low Stock ({medicine.stock_qty})
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
      In Stock ({medicine.stock_qty})
    </span>
  );
}
