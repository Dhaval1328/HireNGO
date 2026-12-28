import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  GraduationCap,
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  MapPin,
  Clock,
  Banknote,
  Award,
  Building2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import Pagination from '../components/Pagination.jsx';
import ProgramApplyModal from '../components/ProgramApplyModal.jsx';
import { DURATION_CATEGORIES, UN_SDGS, WORK_MODES } from '../data/siteData.js';

const PAGE_SIZE = 6;

function RadioGroup({ title, options, selected, onSelect, allLabel = 'All' }) {
  return (
    <div className="border-b border-sand-200 pb-4 last:border-b-0 last:pb-0">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {title}
      </h3>
      <div className="mt-2.5 space-y-1.5">
        {[{ value: 'All', label: allLabel }, ...options].map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          const active = selected === val;
          return (
            <label
              key={val}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-sm hover:bg-sand-50"
            >
              <input
                type="radio"
                name={`internship-${title}`}
                checked={active}
                onChange={() => onSelect(val)}
                className="h-4 w-4 border-slate-300 text-brand-700 focus:ring-brand-500"
              />
              <span className={active ? 'font-semibold text-brand-800' : 'text-slate-700'}>
                {lbl}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

export default function InternshipsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const qParam = searchParams.get('q') || '';
  const creditParam = searchParams.get('credit') || 'All';
  const stipendParam = searchParams.get('stipend') || 'All';
  const durationParam = searchParams.get('duration') || 'All';
  const sdgParam = searchParams.get('sdg') || 'All';
  const workModeParam = searchParams.get('workMode') || 'All';
  const sortParam = searchParams.get('sort') || 'newest';
  const pageParam = Math.max(
    1,
    Number.parseInt(searchParams.get('page') || '1', 10) || 1
  );

  const [searchInput, setSearchInput] = useState(qParam);
  const [internships, setInternships] = useState([]);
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
  const [selectedProgram, setSelectedProgram] = useState(null);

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
      sort: sortParam,
    });
    if (qParam.trim()) apiParams.set('q', qParam.trim());
    if (creditParam !== 'All') apiParams.set('credit', creditParam);
    if (stipendParam !== 'All') apiParams.set('stipend', stipendParam);
    if (durationParam !== 'All') apiParams.set('duration', durationParam);
    if (sdgParam !== 'All') apiParams.set('sdg', sdgParam);
    if (workModeParam !== 'All') apiParams.set('workMode', workModeParam);

    fetch(`/api/internships?${apiParams.toString()}`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Unable to load internships.');
        return data;
      })
      .then((data) => {
        setInternships(Array.isArray(data.internships) ? data.internships : []);
        if (data.pagination) setPagination(data.pagination);
        if (data.filters?.sdgs?.length) setAvailableSdgs(data.filters.sdgs);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setInternships([]);
        setError(err.message || 'Unable to reach HireNGO API.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [
    qParam,
    creditParam,
    stipendParam,
    durationParam,
    sdgParam,
    workModeParam,
    sortParam,
    pageParam,
    reloadTick,
  ]);

  const handleResetAll = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const activeCount = [
    qParam.trim() !== '',
    creditParam !== 'All',
    stipendParam !== 'All',
    durationParam !== 'All',
    sdgParam !== 'All',
    workModeParam !== 'All',
  ].filter(Boolean).length;

  return (
    <div className="bg-sand-50 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Card */}
        <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-700">
                <GraduationCap className="h-4 w-4" />
                Student &amp; Early-Career Tracks
              </span>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                NGO Internships Directory
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                Filter hands-on non-profit internships by academic credit eligibility,
                stipend status, program duration, and UN Sustainable Development Goals.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="int-sort" className="text-xs font-semibold text-slate-500">
                Sort by
              </label>
              <select
                id="int-sort"
                value={sortParam}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="rounded-xl border border-sand-200 bg-sand-50 px-3.5 py-2 text-sm font-semibold text-slate-700 focus:border-brand-500 focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="stipend_desc">Highest Stipend</option>
                <option value="duration_asc">Shortest Duration</option>
              </select>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParams({ q: searchInput.trim() });
            }}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
            role="search"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search internships, skills (e.g. QGIS, React), NGOs, or cities..."
                className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-3 pl-11 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    if (qParam) updateParams({ q: '' });
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-sand-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-800 sm:flex-none"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-sand-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-sand-50 lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 text-brand-700" />
                Filters
                {activeCount > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-700 text-[11px] font-bold text-white">
                    {activeCount}
                  </span>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Layout: Filter Sidebar + Listings */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <aside className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:col-span-3 lg:block`}>
            <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
              <div className="mb-4 flex items-center justify-between border-b border-sand-200 pb-4">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-brand-700" />
                  <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
                    Internship Filters
                  </h2>
                </div>
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <RadioGroup
                  title="Academic Credit"
                  allLabel="All Internships"
                  selected={creditParam}
                  onSelect={(val) => {
                    updateParams({ credit: val });
                    setMobileFiltersOpen(false);
                  }}
                  options={[
                    { value: 'true', label: 'Academic Credit Eligible' },
                    { value: 'false', label: 'Non-Credit Only' },
                  ]}
                />

                <RadioGroup
                  title="Stipend"
                  allLabel="Paid & Unpaid"
                  selected={stipendParam}
                  onSelect={(val) => {
                    updateParams({ stipend: val });
                    setMobileFiltersOpen(false);
                  }}
                  options={[
                    { value: 'paid', label: 'Paid Stipend' },
                    { value: 'unpaid', label: 'Unpaid / Credit Only' },
                  ]}
                />

                <RadioGroup
                  title="Duration"
                  allLabel="Any Duration"
                  selected={durationParam}
                  onSelect={(val) => {
                    updateParams({ duration: val });
                    setMobileFiltersOpen(false);
                  }}
                  options={DURATION_CATEGORIES.map((d) => ({ value: d, label: d }))}
                />

                <RadioGroup
                  title="Work Mode"
                  allLabel="All Modes"
                  selected={workModeParam}
                  onSelect={(val) => {
                    updateParams({ workMode: val });
                    setMobileFiltersOpen(false);
                  }}
                  options={WORK_MODES.map((m) => ({ value: m, label: m }))}
                />

                <div>
                  <label
                    htmlFor="internship-sdg-select"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    UN SDG Alignment
                  </label>
                  <select
                    id="internship-sdg-select"
                    value={sdgParam}
                    onChange={(e) => {
                      updateParams({ sdg: e.target.value });
                      setMobileFiltersOpen(false);
                    }}
                    className="mt-2 w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="All">All SDGs</option>
                    {availableSdgs.map((sdg) => (
                      <option key={sdg} value={sdg}>
                        {sdg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </aside>

          {/* Cards Grid */}
          <div className="lg:col-span-9">
            {error ? (
              <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center">
                <AlertCircle className="mx-auto h-8 w-8 text-rose-600" />
                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  Unable to fetch internships
                </h2>
                <p className="mt-2 text-sm text-slate-600">{error}</p>
                <button
                  type="button"
                  onClick={() => setReloadTick((t) => t + 1)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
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
                    className="h-72 animate-pulse rounded-2xl border border-sand-200 bg-white p-6"
                  />
                ))}
              </div>
            ) : internships.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-sand-200 bg-white px-6 py-16 text-center">
                <p className="text-lg font-bold text-slate-900">
                  No internships match these criteria
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Adjust credit, stipend, duration, or SDG filters to see more openings.
                </p>
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center justify-between text-sm text-slate-600">
                  <span>
                    Showing <strong className="text-slate-900">{pagination.total}</strong>{' '}
                    {pagination.total === 1 ? 'internship' : 'internships'}
                  </span>
                  <span>
                    Page <strong className="text-slate-900">{pagination.page}</strong> of{' '}
                    <strong className="text-slate-900">{pagination.totalPages}</strong>
                  </span>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {internships.map((item) => (
                    <article
                      key={item._id}
                      className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">
                            {item.cause}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                item.academicCredit
                                  ? 'border-indigo-200 bg-indigo-50 text-indigo-800'
                                  : 'border-sand-200 bg-sand-50 text-slate-600'
                              }`}
                            >
                              <Award className="h-3 w-3" />
                              {item.academicCredit ? 'Credit Eligible' : 'Non-Credit'}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                item.isPaid
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                  : 'border-amber-200 bg-amber-50 text-amber-800'
                              }`}
                            >
                              {item.isPaid ? 'Paid' : 'Unpaid'}
                            </span>
                          </div>
                        </div>

                        <h3 className="mt-4 text-lg font-bold text-slate-900">
                          {item.title}
                        </h3>

                        <div className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                          <Building2 className="h-4 w-4 text-slate-400" />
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
                          {item.summary}
                        </p>

                        {item.sdgs?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {item.sdgs.map((sdg) => (
                              <span
                                key={sdg}
                                className="rounded-md bg-sand-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                              >
                                {sdg.split(':')[0]}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-5 space-y-4 border-t border-sand-200 pt-4">
                        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Banknote className="h-3.5 w-3.5 text-brand-700" />
                            {item.stipendDisplay}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {item.durationMonths} Months ({item.durationCategory})
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {item.location}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          {item.skills?.length > 0 ? (
                            <span className="truncate text-xs text-slate-500">
                              Skills: {item.skills.join(', ')}
                            </span>
                          ) : (
                            <span />
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedProgram(item)}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-brand-800"
                          >
                            Apply Now
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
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

      <ProgramApplyModal
        program={selectedProgram}
        programType="internship"
        isOpen={Boolean(selectedProgram)}
        onClose={() => setSelectedProgram(null)}
      />
    </div>
  );
}
