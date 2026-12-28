import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Users,
  Calendar,
  Globe,
  Mail,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  Sparkles,
  ArrowRight,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';

export default function NgoProfilePage() {
  const { idOrSlug } = useParams();
  const [ngo, setNgo] = useState(null);
  const [openings, setOpenings] = useState({
    jobs: [],
    internships: [],
    fellowships: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetch(`/api/ngos/${idOrSlug}`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'NGO profile not found.');
        return data;
      })
      .then((data) => {
        setNgo(data.ngo || null);
        if (data.openings) {
          setOpenings({
            jobs: data.openings.jobs || [],
            internships: data.openings.internships || [],
            fellowships: data.openings.fellowships || [],
          });
        }
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load NGO profile.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [idOrSlug]);

  if (loading) {
    return (
      <section className="bg-sand-50 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="h-6 w-40 animate-pulse rounded bg-sand-200" />
          <div className="mt-6 h-56 animate-pulse rounded-3xl border border-sand-200 bg-white" />
          <div className="mt-8 h-72 animate-pulse rounded-3xl border border-sand-200 bg-white" />
        </div>
      </section>
    );
  }

  if (error || !ngo) {
    return (
      <section className="bg-sand-50 py-20">
        <div className="mx-auto max-w-xl px-4 text-center">
          <div className="rounded-3xl border border-sand-200 bg-white p-8 shadow-sm">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-600" />
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
              NGO Profile Not Found
            </h1>
            <p className="mt-2 text-sm text-slate-600">{error}</p>
            <Link
              to="/ngos"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to NGO Directory
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const totalOpenings =
    openings.jobs.length + openings.internships.length + openings.fellowships.length;

  return (
    <div className="bg-sand-50 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/ngos"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to NGO Directory
        </Link>

        {/* Profile Hero Card */}
        <header className="mt-5 rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-extrabold ${
                  ngo.accentColor || 'bg-brand-100 text-brand-800'
                }`}
              >
                {ngo.badge}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800">
                    {ngo.cause}
                  </span>
                  {ngo.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified NGO
                    </span>
                  )}
                  {ngo.registrationId && (
                    <span className="rounded-full border border-sand-200 bg-sand-50 px-3 py-1 text-xs font-medium text-slate-600">
                      Reg: {ngo.registrationId}
                    </span>
                  )}
                </div>

                <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {ngo.name}
                </h1>
                <p className="mt-2 max-w-2xl text-base text-slate-600">{ngo.tagline}</p>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-brand-700" />
                    {ngo.headquarters}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-brand-700" />
                    {ngo.teamSize}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-brand-700" />
                    Founded {ngo.foundedYear}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 lg:shrink-0">
              {ngo.website && (
                <a
                  href={ngo.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-sand-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-sand-50"
                >
                  <Globe className="h-4 w-4 text-brand-700" />
                  Website
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {ngo.email && (
                <a
                  href={`mailto:${ngo.email}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
                >
                  <Mail className="h-4 w-4" />
                  Contact NGO
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Body Grid */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left: Mission, Impact, Active Roles */}
          <div className="space-y-8 lg:col-span-8">
            <section className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-700">
                Mission Statement
              </p>
              <blockquote className="mt-2 text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl">
                &ldquo;{ngo.mission}&rdquo;
              </blockquote>

              <h2 className="mt-7 text-lg font-extrabold text-slate-900">
                About {ngo.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {ngo.about}
              </p>

              {ngo.impactHighlights?.length > 0 && (
                <>
                  <h3 className="mt-7 text-lg font-extrabold text-slate-900">
                    Verified Impact Highlights
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {ngo.impactHighlights.map((highlight, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700 sm:text-base"
                      >
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            {/* Open Opportunities Section */}
            <section className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Open Opportunities ({totalOpenings})
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Current jobs, internships, and fellowships with {ngo.name}
                  </p>
                </div>
              </div>

              {totalOpenings === 0 ? (
                <p className="mt-6 rounded-2xl bg-sand-50 p-6 text-center text-sm text-slate-600">
                  No open listings at this moment. Check back soon or explore other NGOs.
                </p>
              ) : (
                <div className="mt-6 space-y-6">
                  {openings.jobs.length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        <Briefcase className="h-4 w-4 text-brand-700" />
                        Jobs &amp; Volunteer Roles ({openings.jobs.length})
                      </h3>
                      <div className="mt-3 space-y-3">
                        {openings.jobs.map((job) => (
                          <Link
                            key={job._id}
                            to={`/jobs/${job._id}`}
                            className="flex items-center justify-between gap-4 rounded-2xl border border-sand-200 bg-sand-50/50 p-4 transition-colors hover:border-brand-300 hover:bg-white"
                          >
                            <div>
                              <p className="font-bold text-slate-900">{job.title}</p>
                              <p className="mt-0.5 text-xs text-slate-600">
                                {job.jobType} &middot; {job.location} &middot;{' '}
                                {job.compensation}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 text-brand-700" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {openings.internships.length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        <GraduationCap className="h-4 w-4 text-brand-700" />
                        Internships ({openings.internships.length})
                      </h3>
                      <div className="mt-3 space-y-3">
                        {openings.internships.map((intern) => (
                          <Link
                            key={intern._id}
                            to={`/internships?q=${encodeURIComponent(ngo.name)}`}
                            className="flex items-center justify-between gap-4 rounded-2xl border border-sand-200 bg-sand-50/50 p-4 transition-colors hover:border-brand-300 hover:bg-white"
                          >
                            <div>
                              <p className="font-bold text-slate-900">{intern.title}</p>
                              <p className="mt-0.5 text-xs text-slate-600">
                                {intern.durationMonths} Months &middot;{' '}
                                {intern.stipendDisplay} &middot;{' '}
                                {intern.academicCredit ? 'Credit Eligible' : 'Non-Credit'}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 text-brand-700" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {openings.fellowships.length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        <Sparkles className="h-4 w-4 text-brand-700" />
                        Fellowships ({openings.fellowships.length})
                      </h3>
                      <div className="mt-3 space-y-3">
                        {openings.fellowships.map((fellow) => (
                          <Link
                            key={fellow._id}
                            to={`/fellowships?q=${encodeURIComponent(ngo.name)}`}
                            className="flex items-center justify-between gap-4 rounded-2xl border border-sand-200 bg-sand-50/50 p-4 transition-colors hover:border-brand-300 hover:bg-white"
                          >
                            <div>
                              <p className="font-bold text-slate-900">{fellow.title}</p>
                              <p className="mt-0.5 text-xs text-slate-600">
                                {fellow.cohort} &middot; {fellow.duration} &middot;{' '}
                                {fellow.stipend}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 text-brand-700" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar: UN SDGs & Focus Areas */}
          <aside className="space-y-6 lg:col-span-4">
            <section className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                UN SDG Alignment
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Click any SDG to find aligned organizations
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(ngo.sdgs || []).map((sdg) => (
                  <Link
                    key={sdg}
                    to={`/ngos?sdg=${encodeURIComponent(sdg)}`}
                    className="rounded-xl border border-brand-200 bg-brand-50/70 px-3 py-2 text-xs font-semibold text-brand-900 transition-colors hover:bg-brand-100"
                  >
                    {sdg}
                  </Link>
                ))}
              </div>
            </section>

            {ngo.focusAreas?.length > 0 && (
              <section className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                  Core Focus Areas
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {ngo.focusAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-xl bg-sand-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
