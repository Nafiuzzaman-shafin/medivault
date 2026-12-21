import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  FileCheck2,
  Clock,
  ArrowRight,
  Sparkles,
  Pill,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { MedicineCard } from '../components/MedicineCard';
import type { Medicine, Symptom } from '../types/models';

export function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [featured, setFeatured] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [symRes, medRes] = await Promise.all([
          apiRequest<{ symptoms: Symptom[] }>('/api/symptoms'),
          apiRequest<{ medicines: Medicine[] }>('/api/medicines?inStock=true&sort=name'),
        ]);
        if (!active) return;
        setSymptoms(symRes.data?.symptoms ?? []);
        setFeatured((medRes.data?.medicines ?? []).slice(0, 8));
      } catch {
        // leave empty cleanly
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/catalog?search=${encodeURIComponent(q)}` : '/catalog');
  }

  return (
    <div>
      {/* Modern Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-cyan-100/60 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-800">
              <Sparkles className="h-3.5 w-3.5" />
              Automated Drug Interaction Screening Included
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Your local pharmacy,{' '}
              <span className="bg-gradient-to-r from-teal-700 to-cyan-600 bg-clip-text text-transparent">
                safer &amp; simpler.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Search medicines by brand, generic name, or symptom. Reserve stock for quick pickup, upload prescriptions securely, and catch harmful drug interactions before you order.
            </p>

            {/* Quick Search */}
            <form
              onSubmit={handleSearch}
              className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-200/60 focus-within:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10"
            >
              <Search className="ml-2.5 h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Napa, Paracetamol, Fever, Acidity…"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                Search
              </button>
            </form>

            {/* Symptom shortcut pills */}
            {symptoms.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <span className="text-xs font-medium text-slate-400">Popular:</span>
                {symptoms.slice(0, 6).map((sym) => (
                  <Link
                    key={sym.id}
                    to={`/catalog?symptom=${encodeURIComponent(sym.name)}`}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
                  >
                    {sym.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 3-Pillar Clinical Trust Strip */}
          <div className="mt-14 grid gap-4 sm:grid-cols-3">
            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Generic Safety Checks
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Cross-checks every cart item against both your cart and past 7-day order history at the generic-name level.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <FileCheck2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Verified Prescriptions
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Upload Rx photos directly to cloud storage for fast pharmacist review and approval notifications.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Zero-Wait Pickup
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Lock in live stock before heading to the counter, and reorder previous prescriptions in one click.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Medicines */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              In-Stock Medicines
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Fresh, non-expired inventory ready for reservation.
            </p>
          </div>
          <Link
            to="/catalog"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-teal-700 shadow-xs ring-1 ring-slate-200 transition hover:bg-teal-50 hover:ring-teal-200"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="aspect-[4/3] rounded-xl bg-slate-100" />
                <div className="mt-4 h-4 w-2/3 rounded bg-slate-100" />
                <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
                <div className="mt-8 h-10 w-full rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Pill className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              No medicines available yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Make sure MySQL is running and seeded with <code>database/seed.sql</code>.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((med) => (
              <MedicineCard key={med.id} medicine={med} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
