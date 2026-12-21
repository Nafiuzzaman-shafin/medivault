import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Building2,
  FileText,
  AlertTriangle,
  Ban,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatCurrency, formatDate } from '../lib/format';
import { SafeImage } from '../components/SafeImage';
import { StockStatusBadge } from '../components/StatusBadge';
import { MedicineCard } from '../components/MedicineCard';
import type { Medicine } from '../types/models';

export function MedicineDetailPage() {
  const { id } = useParams();

  const [medicine, setMedicine] = useState<Medicine | null>(null);
  const [related, setRelated] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiRequest<{ medicine: Medicine; related: Medicine[] }>(
          `/api/medicines/${id}`,
        );
        if (!active) return;
        setMedicine(res.data?.medicine ?? null);
        setRelated(res.data?.related ?? []);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Medicine not found.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !medicine) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Medicine Not Found</h1>
        <p className="mt-2 text-sm text-slate-500">{error || 'This item is unavailable.'}</p>
        <Link
          to="/catalog"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>
      </div>
    );
  }

  const unavailable = medicine.is_expired || medicine.is_out_of_stock;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/catalog"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catalog
      </Link>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="grid lg:grid-cols-12">
          {/* Image */}
          <div className="relative aspect-[4/3] bg-slate-50 lg:col-span-5 lg:aspect-auto lg:min-h-[420px]">
            <SafeImage
              src={medicine.image_url}
              alt={medicine.name}
              fallbackLabel={medicine.generic_name}
              className="h-full w-full object-cover"
            />
            {medicine.requires_prescription && (
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                <FileText className="h-3.5 w-3.5" />
                Prescription Required
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                {medicine.category}
              </span>
              <StockStatusBadge medicine={medicine} />
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
              {medicine.name}{' '}
              <span className="text-xl font-semibold text-slate-400">
                {medicine.strength}
              </span>
            </h1>
            <p className="mt-1 text-base font-medium text-slate-600">
              Generic: <span className="text-slate-900">{medicine.generic_name}</span>
            </p>

            {medicine.description && (
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {medicine.description}
              </p>
            )}

            {/* Metadata grid */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                <Building2 className="h-5 w-5 text-slate-400" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Manufacturer
                  </p>
                  <p className="text-sm font-bold text-slate-800">{medicine.brand}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                <Calendar
                  className={`h-5 w-5 ${
                    medicine.is_expired
                      ? 'text-rose-500'
                      : medicine.is_expiring_soon
                        ? 'text-amber-500'
                        : 'text-slate-400'
                  }`}
                />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Expiry Date
                  </p>
                  <p
                    className={`text-sm font-bold ${
                      medicine.is_expired
                        ? 'text-rose-700'
                        : medicine.is_expiring_soon
                          ? 'text-amber-700'
                          : 'text-slate-800'
                    }`}
                  >
                    {formatDate(medicine.expiry_date)}
                    {medicine.is_expired
                      ? ' (Expired)'
                      : medicine.is_expiring_soon
                        ? ` (${medicine.days_until_expiry}d left)`
                        : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* Symptoms */}
            {medicine.symptoms.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Commonly Used For
                </p>
                <div className="flex flex-wrap gap-2">
                  {medicine.symptoms.map((sym) => (
                    <Link
                      key={sym}
                      to={`/catalog?symptom=${encodeURIComponent(sym)}`}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
                    >
                      {sym}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Notices */}
            {medicine.requires_prescription && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-indigo-200 bg-indigo-50 p-3.5 text-xs text-indigo-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <p>
                  A valid doctor&apos;s prescription photo is required for dispensing this medicine.
                </p>
              </div>
            )}

            {/* Price & Availability Summary */}
            <div className="mt-auto pt-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                <div>
                  <p className="text-xs font-medium text-slate-400">Unit Price</p>
                  <p className="text-3xl font-extrabold tracking-tight text-slate-900">
                    {formatCurrency(medicine.price)}
                  </p>
                </div>

                {unavailable ? (
                  <div className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
                    <Ban className="h-4 w-4" />
                    {medicine.is_expired ? 'Expired — Unavailable' : 'Currently Out of Stock'}
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-4 w-4" />
                    Available in Pharmacy ({medicine.stock_qty} units)
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Medicines */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-xl font-extrabold tracking-tight text-slate-900">
            More in {medicine.category}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((med) => (
              <MedicineCard key={med.id} medicine={med} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
