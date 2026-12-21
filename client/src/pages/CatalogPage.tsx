import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Pill } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { MedicineCard } from '../components/MedicineCard';
import type { Medicine, Symptom } from '../types/models';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const [symptom, setSymptom] = useState(searchParams.get('symptom') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [rxFilter, setRxFilter] = useState(searchParams.get('rx') || '');
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('inStock') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'name');

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sync debounce
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 260);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load filter metadata once
  useEffect(() => {
    (async () => {
      try {
        const [symRes, catRes] = await Promise.all([
          apiRequest<{ symptoms: Symptom[] }>('/api/symptoms'),
          apiRequest<{ categories: string[] }>('/api/medicines/categories'),
        ]);
        setSymptoms(symRes.data?.symptoms ?? []);
        setCategories(catRes.data?.categories ?? []);
      } catch {
        // ignore
      }
    })();
  }, []);

  // Load medicines whenever filters change
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (symptom) params.set('symptom', symptom);
    if (category) params.set('category', category);
    if (rxFilter) params.set('rx', rxFilter);
    if (inStockOnly) params.set('inStock', 'true');
    if (sort && sort !== 'name') params.set('sort', sort);

    setSearchParams(params, { replace: true });

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const qs = params.toString();
        const res = await apiRequest<{ medicines: Medicine[] }>(
          `/api/medicines${qs ? `?${qs}` : ''}`,
        );
        if (active) setMedicines(res.data?.medicines ?? []);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load catalog.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [debouncedSearch, symptom, category, rxFilter, inStockOnly, sort, setSearchParams]);

  const hasFilters = Boolean(
    debouncedSearch || symptom || category || rxFilter || inStockOnly || sort !== 'name',
  );

  function clearAll() {
    setSearchInput('');
    setDebouncedSearch('');
    setSymptom('');
    setCategory('');
    setRxFilter('');
    setInStockOnly(false);
    setSort('name');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Medicine Catalog
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search by brand name, generic ingredient, or symptom to find the right medicine.
          </p>
        </div>
        <p className="text-sm font-semibold text-slate-600">
          {loading ? 'Searching…' : `${medicines.length} medicine${medicines.length === 1 ? '' : 's'} found`}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="mb-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Brand, generic name, or symptom…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={rxFilter}
              onChange={(e) => setRxFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none"
            >
              <option value="">All Types</option>
              <option value="false">OTC Only</option>
              <option value="true">Rx Required</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none"
            >
              <option value="name">Sort: Name (A–Z)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="expiry">Expiry: Soonest</option>
            </select>
          </div>
        </div>

        {/* Symptom Pills + toggles */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Symptom:
            </span>
            <button
              type="button"
              onClick={() => setSymptom('')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                symptom === ''
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All
            </button>
            {symptoms.map((sym) => (
              <button
                key={sym.id}
                type="button"
                onClick={() => setSymptom(symptom === sym.name ? '' : sym.name)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  symptom === sym.name
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-800'
                }`}
              >
                {sym.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
              />
              In stock &amp; valid only
            </label>
            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-rose-600 hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-medium text-rose-800">
          {error}
        </div>
      ) : loading ? (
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
      ) : medicines.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Pill className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No medicines matched</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing some filters or searching with a generic name like &quot;Paracetamol&quot;.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="mt-5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {medicines.map((med) => (
            <MedicineCard key={med.id} medicine={med} />
          ))}
        </div>
      )}
    </div>
  );
}
