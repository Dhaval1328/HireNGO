import { useState } from 'react';
import { X, Send, CheckCircle2, AlertCircle, MapPin, Banknote, Clock } from 'lucide-react';

export default function ProgramApplyModal({ program, programType, isOpen, onClose }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    universityOrRole: '',
    portfolioUrl: '',
    statement: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  if (!isOpen || !program) return null;

  const endpoint =
    programType === 'fellowship'
      ? `/api/fellowships/${program._id}/apply`
      : `/api/internships/${program._id}/apply`;

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: 'idle', message: '' });

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to submit application.');
      }

      setStatus({
        type: 'success',
        message: data.message || 'Your application has been submitted!',
      });
      setFormData({
        fullName: '',
        email: '',
        universityOrRole: '',
        portfolioUrl: '',
        statement: '',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.message || 'Something went wrong while submitting.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const bullets =
    programType === 'fellowship' ? program.eligibility : program.responsibilities;
  const bulletHeading =
    programType === 'fellowship' ? 'Eligibility Highlights' : 'Key Responsibilities';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="program-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-sand-200 bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 transition-colors hover:bg-sand-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-bold uppercase tracking-widest text-brand-700">
          {programType === 'fellowship' ? program.cohort : 'Internship Application'}
        </p>
        <h2 id="program-modal-title" className="mt-1 text-2xl font-extrabold text-slate-900">
          {program.title}
        </h2>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
          <span className="font-semibold text-slate-800">{program.organization}</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {program.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {programType === 'fellowship'
              ? program.duration
              : `${program.durationMonths} Months`}
          </span>
          <span className="inline-flex items-center gap-1">
            <Banknote className="h-3.5 w-3.5 text-slate-400" />
            {programType === 'fellowship' ? program.stipend : program.stipendDisplay}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          {program.description || program.summary}
        </p>

        {bullets?.length > 0 && (
          <div className="mt-4 rounded-2xl bg-sand-50 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              {bulletHeading}
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {bullets.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {status.type === 'success' ? (
          <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50 p-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-brand-700" />
            <h3 className="mt-3 text-lg font-bold text-slate-900">
              Application Submitted
            </h3>
            <p className="mt-2 text-sm text-slate-600">{status.message}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4 border-t border-sand-200 pt-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="prog-fullName"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Full Name *
                </label>
                <input
                  id="prog-fullName"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={handleChange('fullName')}
                  placeholder="Priya Sharma"
                  className="mt-1.5 w-full rounded-xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prog-email"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Email Address *
                </label>
                <input
                  id="prog-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange('email')}
                  placeholder="you@university.edu"
                  className="mt-1.5 w-full rounded-xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="prog-university"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  {programType === 'fellowship'
                    ? 'Current Role / Background'
                    : 'University / Degree Program'}
                </label>
                <input
                  id="prog-university"
                  type="text"
                  value={formData.universityOrRole}
                  onChange={handleChange('universityOrRole')}
                  placeholder={
                    programType === 'fellowship'
                      ? 'Public Health Analyst'
                      : 'B.Sc. Environmental Science'
                  }
                  className="mt-1.5 w-full rounded-xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prog-portfolio"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  LinkedIn / Portfolio URL
                </label>
                <input
                  id="prog-portfolio"
                  type="url"
                  value={formData.portfolioUrl}
                  onChange={handleChange('portfolioUrl')}
                  placeholder="https://linkedin.com/in/your-profile"
                  className="mt-1.5 w-full rounded-xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="prog-statement"
                className="block text-xs font-bold uppercase tracking-wide text-slate-700"
              >
                Motivation &amp; Relevant Experience *
              </label>
              <textarea
                id="prog-statement"
                rows={3}
                required
                value={formData.statement}
                onChange={handleChange('statement')}
                placeholder="Tell us why this cause and program align with your goals..."
                className="mt-1.5 w-full rounded-xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>

            {status.type === 'error' && (
              <p className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{status.message}</span>
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-sand-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-sand-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
