import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Search,
  MapPin,
  Clock,
  Banknote,
  Building2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  X,
} from 'lucide-react';
import Pagination from '../components/Pagination.jsx';
import ProgramApplyModal from '../components/ProgramApplyModal.jsx';
import { CATEGORIES, UN_SDGS, WORK_MODES } from '../data/siteData.js';

const PAGE_SIZE = 6;

export default function FellowshipsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const causeParam = searchParams.get('cause') || 'All';
  const sdgParam = searchParams.get('sdg') || 'All';
  const workModeParam = searchParams.get('workMode') || 'All';
  const pageParam = Math.max(
    1,
    Number.parseInt(searchParams.get('page') || '1', 10) || 1
  );

  const [searchInput, setSearchInput] = useState(qParam);
  const [fellowships, setFellowships] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  });
  const [availableSdgs, setAvailableSdgs] = useState(UN_SDGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);
  const [selectedFellowship, setSelectedFellowship] = useState(null);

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
    if (sdgParam !== 'All') apiParams.set('sdg', sdgParam);
    if (workModeParam !== 'All') apiParams.set('workMode', workModeParam);

    fetch(`/api/fellowships?${apiParams.toString()}`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Unable to load fellowships.');
        return data;
      })
      .then((data) => {
        setFellowships(Array.isArray(data.fellowships) ? data.fellowships : []);
        if (data.pagination) setPagination(data.pagination);
        if (data.filters?.sdgs?.length) setAvailableSdgs(data.filters.sdgs);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setFellowships([]);
        setError(err.message || 'Unable to load fellowships from API.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [qParam, causeParam, sdgParam, workModeParam, pageParam, reloadTick]);

  const hasFilters =
    qParam.trim() !== '' ||
    causeParam !== 'All' ||
    sdgParam !== 'All' ||
    workModeParam !== 'All';

  return (
    <div className="bg-sand-50">
      {/* Hero Banner */}
      <section className="border-b border-sand-200 bg-gradient-to-b from-brand-900 to-brand-800 py-14 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-brand-100">
            <Sparkles className="h-3.5 w-3.5" />
            Cohort-Based Leadership Programs
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            HireNGO Impact Fellowships
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-100 sm:text-base">
            Join 6 to 12 month paid cohorts mentored by frontline NGO directors across
            climate resilience, public education, healthcare, and civic tech.
          </p>

          {/* Filter & Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParams({ q: searchInput.trim() });
            }}
            className="mt-8 grid gap-3 rounded-2xl bg-white p-3 text-slate-900 shadow-lg md:grid-cols-12"
          >
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search fellowships, cohorts, NGOs..."
                className="w-full rounded-xl border border-sand-200 bg-sand-50 py-2.5 pl-10 pr-8 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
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
              aria-label="Filter by Cause"
              value={causeParam}
              onChange={(e) => updateParams({ cause: e.target.value })}
              className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none md:col-span-3"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by UN SDG"
              value={sdgParam}
              onChange={(e) => updateParams({ sdg: e.target.value })}
              className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none md:col-span-3"
            >
              <option value="All">All UN SDGs</option>
              {availableSdgs.map((sdg) => (
                <option key={sdg} value={sdg}>
                  {sdg}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Work Mode"
              value={workModeParam}
              onChange={(e) => updateParams({ workMode: e.target.value })}
              className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none md:col-span-2"
            >
              <option value="All">All Modes</option>
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </form>
        </div>
      </section>

      {/* Listings Section */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              Showing <strong className="text-slate-900">{pagination.total}</strong>{' '}
              active {pagination.total === 1 ? 'fellowship' : 'fellowships'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchParams({});
                }}
                className="text-xs font-semibold text-brand-700 underline hover:text-brand-800"
              >
                Clear all filters
              </button>
            )}
          </div>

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
            <div className="grid gap-6 md:grid-cols-2">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-3xl border border-sand-200 bg-white"
                />
              ))}
            </div>
          ) : fellowships.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-sand-200 bg-white px-6 py-16 text-center">
              <p className="text-lg font-bold text-slate-900">
                No fellowships match your filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchParams({});
                }}
                className="mt-4 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white"
              >
                View all fellowships
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 lg:grid-cols-2">
                {fellowships.map((item) => (
                  <article
                    key={item._id}
                    className="flex flex-col justify-between rounded-3xl border border-sand-200 bg-white p-7 shadow-sm transition-all hover:border-brand-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800">
                          {item.cohort}
                        </span>
                        <span className="rounded-full border border-sand-200 bg-sand-50 px-3 py-1 text-xs font-semibold text-slate-700">
                          {item.cause} &middot; {item.workMode}
                        </span>
                      </div>

                      <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                        {item.title}
                      </h2>

                      <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                        <Building2 className="h-4 w-4 text-brand-700" />
                        {item.ngoSlug ? (
                          <Link
                            to={`/ngos/${item.ngoSlug}`}
                            className="hover:text-brand-700 hover:underline"
                          >
                            {item.organization}
                          </Link>
                        ) : (
                          <span>{item.organization}</span>
                        )}
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {item.description || item.summary}
                      </p>

                      {item.eligibility?.length > 0 && (
                        <ul className="mt-4 space-y-1.5">
                          {item.eligibility.slice(0, 2).map((point, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs text-slate-600 sm:text-sm"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {item.sdgs?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {item.sdgs.map((sdg) => (
                            <span
                              key={sdg}
                              className="rounded-md bg-sand-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                            >
                              {sdg}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex flex-col justify-between gap-4 border-t border-sand-200 pt-5 sm:flex-row sm:items-center">
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Banknote className="h-3.5 w-3.5 text-brand-700" />
                          {item.stipend}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {item.duration}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {item.location}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedFellowship(item)}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-800"
                      >
                        Apply for Fellowship
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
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
      </section>

      <ProgramApplyModal
        program={selectedFellowship}
        programType="fellowship"
        isOpen={Boolean(selectedFellowship)}
        onClose={() => setSelectedFellowship(null)}
      />
    </div>
  );
}
