import type { OrderStatus, PrescriptionStatus } from '../types/models';

export function formatCurrency(amount: number): string {
  return `৳${Number(amount || 0).toFixed(2)}`;
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeTime(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(dateStr);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; className: string; dotColor: string }
> = {
  pending_rx: {
    label: 'Pending Rx',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    dotColor: 'bg-amber-500',
  },
  pending: {
    label: 'Pending',
    className: 'bg-sky-50 text-sky-800 border-sky-200',
    dotColor: 'bg-sky-500',
  },
  approved: {
    label: 'Approved',
    className: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dotColor: 'bg-indigo-500',
  },
  ready_for_pickup: {
    label: 'Ready for Pickup',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotColor: 'bg-emerald-500',
  },
  completed: {
    label: 'Completed',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: 'bg-slate-500',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
    dotColor: 'bg-rose-500',
  },
};

export const RX_STATUS_META: Record<
  PrescriptionStatus,
  { label: string; className: string }
> = {
  pending: {
    label: 'Pending Review',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  approved: {
    label: 'Rx Approved',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  rejected: {
    label: 'Rx Rejected',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};
