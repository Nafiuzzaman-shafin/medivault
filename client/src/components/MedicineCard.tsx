import { Link } from 'react-router-dom';
import { ArrowRight, FileText, CalendarClock, Ban } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { StockStatusBadge } from './StatusBadge';
import { formatCurrency } from '../lib/format';
import type { Medicine } from '../types/models';

export function MedicineCard({ medicine }: { medicine: Medicine }) {
  const unavailable = medicine.is_expired || medicine.is_out_of_stock;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md">
      <Link
        to={`/medicines/${medicine.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-50"
      >
        <SafeImage
          src={medicine.image_url}
          alt={medicine.name}
          fallbackLabel={medicine.generic_name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        {/* Top badges */}
        <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-2">
          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-xs backdrop-blur-sm">
            {medicine.category}
          </span>
          {medicine.requires_prescription && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs backdrop-blur-sm">
              <FileText className="h-3 w-3" />
              Rx
            </span>
          )}
        </div>

        {medicine.is_expiring_soon && !medicine.is_expired && (
          <div className="absolute bottom-2.5 left-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs">
              <CalendarClock className="h-3 w-3" />
              Expiring in {medicine.days_until_expiry}d
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              to={`/medicines/${medicine.id}`}
              className="block truncate text-base font-bold text-slate-900 transition group-hover:text-teal-700"
            >
              {medicine.name}
            </Link>
            <p className="truncate text-xs font-medium text-slate-500">
              {medicine.generic_name} · {medicine.strength}
            </p>
          </div>
          <span className="shrink-0 text-xs font-medium text-slate-400">
            {medicine.brand}
          </span>
        </div>

        {/* Symptom tags */}
        {medicine.symptoms.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {medicine.symptoms.slice(0, 3).map((s) => (
              <span
                key={s}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
              >
                {s}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <StockStatusBadge medicine={medicine} />
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              {formatCurrency(medicine.price)}
            </span>
          </div>

          <Link
            to={`/medicines/${medicine.id}`}
            className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              unavailable
                ? 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                : 'bg-teal-700 text-white shadow-xs hover:bg-teal-800'
            }`}
          >
            {unavailable ? (
              <>
                <Ban className="h-4 w-4" />
                {medicine.is_expired ? 'Expired — View Info' : 'Out of Stock'}
              </>
            ) : (
              <>
                View Details
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Link>
        </div>
      </div>
    </article>
  );
}
