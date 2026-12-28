import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HelpCircle,
  Search,
  ChevronDown,
  AlertCircle,
  RefreshCw,
  MessageSquare,
  X,
} from 'lucide-react';

export default function FaqPage() {
  const [faqs, setFaqs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (selectedCategory !== 'All') params.set('category', selectedCategory);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());

    fetch(`/api/faqs?${params.toString()}`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Unable to load FAQs.');
        return data;
      })
      .then((data) => {
        const list = Array.isArray(data.faqs) ? data.faqs : [];
        setFaqs(list);
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (list.length > 0) {
          setOpenId((prev) =>
            list.some((item) => item._id === prev) ? prev : list[0]._id
          );
        } else {
          setOpenId(null);
        }
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setFaqs([]);
        setError(err.message || 'Unable to load FAQs from API.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [selectedCategory, searchQuery, reloadTick]);

  return (
    <div className="bg-sand-50 py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-4 py-1.5 text-xs font-semibold text-brand-800 shadow-sm">
            <HelpCircle className="h-3.5 w-3.5 text-brand-600" />
            <span>Help Center</span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600">
            Answers about NGO verification, internships, academic credit, fellowships,
            and UN SDG matching on HireNGO.
          </p>
        </div>

        {/* Search & Category Pills */}
        <div className="mt-8 rounded-3xl border border-sand-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g. academic credit, SDG, verified, fees)..."
              className="w-full rounded-xl border border-sand-200 bg-sand-50 py-3 pl-11 pr-10 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {['All', ...categories].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-brand-700 bg-brand-700 text-white'
                      : 'border-sand-200 bg-sand-50 text-slate-700 hover:border-brand-300 hover:bg-brand-50'
                  }`}
                >
                  {cat === 'All' ? 'All Topics' : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* FAQ Accordion List */}
        <div className="mt-8 space-y-3">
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
            [1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse rounded-2xl border border-sand-200 bg-white"
              />
            ))
          ) : faqs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-sand-200 bg-white px-6 py-14 text-center">
              <p className="text-lg font-bold text-slate-900">
                No matching questions found
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-4 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Show all FAQs
              </button>
            </div>
          ) : (
            faqs.map((faq) => {
              const isOpen = openId === faq._id;
              return (
                <div
                  key={faq._id}
                  className="overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm transition-colors hover:border-brand-200"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq._id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
                        {faq.category}
                      </span>
                      <h2 className="mt-1 text-base font-bold text-slate-900 sm:text-lg">
                        {faq.question}
                      </h2>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180 text-brand-700' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-sand-100 bg-sand-50/40 px-6 py-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Contact CTA Banner */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl border border-brand-200 bg-brand-50/70 p-7 sm:flex-row">
          <div className="flex items-start gap-3">
            <MessageSquare className="mt-0.5 h-6 w-6 shrink-0 text-brand-700" />
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Still have questions?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Reach out to our team for personalized support with applications or NGO
                onboarding.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="shrink-0 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-800"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
