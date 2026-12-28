import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Building2,
  Search,
  MapPin,
  Users,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  X,
  Globe2,
} from 'lucide-react';
import Pagination from '../components/Pagination.jsx';
import { CATEGORIES, UN_SDGS } from '../data/siteData.js';

const PAGE_SIZE = 9;

export default function NgoDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const qParam = searchParams.get('q') || '';
  const causeParam = searchParams.get('cause') || 'All';
  const cityParam = searchParams.get('city') || 'All';
  const sdgParam = searchParams.get('sdg') || 'All';
  const pageParam = Math.max(
    1,
    Number.parseInt(searchParams.get('page') || '1', 10) || 1
  );

  const [searchInput, setSearchInput] = useState(qParam);
  const [ngos, setNgos] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  });
  const [filterOptions, setFilterOptions] = useState({
    cities: [],
    sdgs: UN_SDGS,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  const updateParams = useCallback(
    (updates, resetPage = true) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, val]) => {
        if (!val || val === 'All') {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      });
      if (resetPage) next.delete('page');
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    const apiParams = new URLSearchParams({
      page: String(pageParam),
      limit: String(PAGE_SIZE),
    });
    if (qParam.trim()) apiParams.set('q', qParam.trim());
    if (causeParam !== 'All') apiParams.set('cause', causeParam);
    if (cityParam !== 'All') apiParams.set('city', cityParam);
    if (sdgParam !== 'All') apiParams.set('sdg', sdgParam);

    fetch(`/api/ngos?${apiParams.toString()}`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Unable to load NGO directory.');
        return data;
      })
      .then((data) => {
        setNgos(Array.isArray(data.ngos) ? data.ngos : []);
        if (data.pagination) setPagination(data.pagination);
        if (data.filters) {
          setFilterOptions({
            cities: data.filters.cities || [],
            sdgs: data.filters.sdgs?.length ? data.filters.sdgs : UN_SDGS,
          });
        }
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setNgos([]);
        setError(err.message || 'Failed to connect to NGO directory API.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [qParam, causeParam, cityParam, sdgParam, pageParam, reloadTick]);

  const hasFilters =
    qParam.trim() !== '' ||
    causeParam !== 'All' ||
    cityParam !== 'All' ||
    sdgParam !== 'All';

  return (
    <div className="bg-sand-50 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Multi-Facet Filter Bar */}
        <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-700">
                <Globe2 className="h-4 w-4" />
                Verified Partner Network
              </span>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                NGO Directory
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                Browse vetted non-governmental organizations by mission cause, city hub,
                and UN Sustainable Development Goal (SDG) alignment.
              </p>
            </div>

            <Link
              to="/contact?topic=NGO+Partnership"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs font-bold text-brand-800 transition-colors hover:bg-brand-100 sm:text-sm lg:self-auto"
            >
              Register Your NGO
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParams({ q: searchInput.trim() });
            }}
            className="mt-6 grid gap-3 md:grid-cols-12"
            role="search"
          >
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search NGO name, focus area, country..."
                className="w-full rounded-xl border border-sand-200 bg-sand-50 py-2.5 pl-10 pr-8 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    if (qParam) updateParams({ q: '' });
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter NGOs by Cause"
              value={causeParam}
              onChange={(e) => updateParams({ cause: e.target.value })}
              className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none md:col-span-2"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter NGOs by City"
              value={cityParam}
              onChange={(e) => updateParams({ city: e.target.value })}
              className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none md:col-span-2"
            >
              <option value="All">All Cities</option>
              {filterOptions.cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter NGOs by UN SDG"
              value={sdgParam}
              onChange={(e) => updateParams({ sdg: e.target.value })}
              className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none md:col-span-3"
            >
              <option value="All">All UN SDGs</option>
              {filterOptions.sdgs.map((sdg) => (
                <option key={sdg} value={sdg}>
                  {sdg}
                </option>
              ))}
            </select>
          </form>

          {hasFilters && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-600">
                Showing <strong>{pagination.total}</strong> matching{' '}
                {pagination.total === 1 ? 'organization' : 'organizations'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchParams({});
                }}
                className="font-semibold text-brand-700 underline hover:text-brand-800"
              >
                Reset all filters
              </button>
            </div>
          )}
        </div>

        {/* Directory Grid */}
        <div className="mt-8">
          {error ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-rose-600" />
              <p className="mt-3 text-base font-bold text-slate-900">{error}</p>
              <button
                type="button"
                onClick={() => setReloadTick((t) => t + 1)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-3xl border border-sand-200 bg-white"
                />
              ))}
            </div>
          ) : ngos.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-sand-200 bg-white px-6 py-16 text-center">
              <Building2 className="mx-auto h-10 w-10 text-slate-400" />
              <p className="mt-3 text-lg font-bold text-slate-900">
                No NGOs match your selected filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchParams({});
                }}
                className="mt-4 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white"
              >
                View all NGOs
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {ngos.map((ngo) => (
                  <article
                    key={ngo._id}
                    className="group flex flex-col justify-between rounded-3xl border border-sand-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl text-base font-extrabold ${
                            ngo.accentColor || 'bg-brand-100 text-brand-800'
                          }`}
                        >
                          {ngo.badge}
                        </div>
                        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
                          {ngo.cause}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-1.5">
                        <h2 className="text-lg font-extrabold text-slate-900">
                          <Link
                            to={`/ngos/${ngo.slug}`}
                            className="transition-colors group-hover:text-brand-700"
                          >
                            {ngo.name}
                          </Link>
                        </h2>
                        {ngo.verified && (
                          <ShieldCheck
                            className="h-4 w-4 shrink-0 text-brand-600"
                            aria-label="Verified Partner"
                          />
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {ngo.tagline}
                      </p>

                      {ngo.sdgs?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {ngo.sdgs.map((sdg) => (
                            <button
                              key={sdg}
                              type="button"
                              onClick={() => updateParams({ sdg })}
                              title={`Filter by ${sdg}`}
                              className="rounded-md bg-sand-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-brand-100 hover:text-brand-800"
                            >
                              {sdg.split(':')[0]}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-sand-200 pt-4 text-xs text-slate-500">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {ngo.headquarters}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {ngo.teamSize}
                        </span>
                      </div>

                      <Link
                        to={`/ngos/${ngo.slug}`}
                        className="inline-flex shrink-0 items-center gap-1 font-bold text-brand-700 hover:text-brand-800"
                      >
                        Profile
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>

              <Pagination
                pagination={pagination}
                onPageChange={(p) => {
                  updateParams({ page: p > 1 ? p : '' }, false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
