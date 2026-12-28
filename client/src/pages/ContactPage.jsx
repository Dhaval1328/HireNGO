import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  HelpCircle,
  MapPin,
} from 'lucide-react';
import { CONTACT_TOPICS } from '../data/siteData.js';

function validateForm(values) {
  const errors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!CONTACT_TOPICS.includes(values.topic)) {
    errors.topic = 'Please select an inquiry topic.';
  }
  if (values.subject.trim().length < 3) {
    errors.subject = 'Subject must be at least 3 characters.';
  }
  if (values.message.trim().length < 15) {
    errors.message = 'Please write at least 15 characters in your message.';
  }
  return errors;
}

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialTopicParam = searchParams.get('topic');
  const defaultTopic = CONTACT_TOPICS.includes(initialTopicParam)
    ? initialTopicParam
    : 'General Inquiry';

  const [values, setValues] = useState({
    name: '',
    email: '',
    topic: defaultTopic,
    organization: '',
    subject: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState({
    type: 'idle',
    message: '',
    contactId: '',
  });

  useEffect(() => {
    if (initialTopicParam && CONTACT_TOPICS.includes(initialTopicParam)) {
      setValues((prev) => ({ ...prev, topic: initialTopicParam }));
    }
  }, [initialTopicParam]);

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setValues((prev) => ({ ...prev, [field]: val }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validateForm(values);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setSubmitResult({
        type: 'error',
        message: 'Please fix the highlighted fields below.',
        contactId: '',
      });
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setSubmitResult({ type: 'idle', message: '', contactId: '' });

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.errors) setFieldErrors(data.errors);
        throw new Error(data.message || 'Could not send your message.');
      }

      setSubmitResult({
        type: 'success',
        message: data.message,
        contactId: data.contactId || '',
      });
      setValues({
        name: '',
        email: '',
        topic: 'General Inquiry',
        organization: '',
        subject: '',
        message: '',
      });
    } catch (err) {
      setSubmitResult({
        type: 'error',
        message: err.message || 'Something went wrong. Please try again.',
        contactId: '',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-sand-50 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
            Get in Touch
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Contact HireNGO
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Questions about NGO verification, internship partnerships, fellowship cohorts,
            or platform support? Send us a message and our team will respond promptly.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left Support Info Column */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-extrabold text-slate-900">
                Direct Support Channels
              </h2>
              <ul className="mt-5 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
                  <div>
                    <p className="font-bold text-slate-900">General &amp; Partner Desk</p>
                    <p className="text-slate-600">hello@hirengo.org</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
                  <div>
                    <p className="font-bold text-slate-900">Trust &amp; Verification</p>
                    <p className="text-slate-600">verify@hirengo.org</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
                  <div>
                    <p className="font-bold text-slate-900">Response Window</p>
                    <p className="text-slate-600">Mon–Fri, within 2 business days</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
                  <div>
                    <p className="font-bold text-slate-900">Distributed Operations</p>
                    <p className="text-slate-600">Bengaluru &middot; Nairobi &middot; London</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-brand-200 bg-brand-50/70 p-6">
              <HelpCircle className="h-6 w-6 text-brand-700" />
              <h3 className="mt-3 text-base font-extrabold text-slate-900">
                Looking for quick answers?
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Check our FAQ for verification guidelines, academic credit details, and
                SDG filtering tips.
              </p>
              <Link
                to="/faqs"
                className="mt-4 inline-flex items-center text-sm font-bold text-brand-700 hover:underline"
              >
                Browse FAQs →
              </Link>
            </div>
          </aside>

          {/* Right Contact Form */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-10">
              {submitResult.type === 'success' ? (
                <div className="rounded-2xl border border-brand-200 bg-brand-50 p-8 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-brand-700" />
                  <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
                    Message Received
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                    {submitResult.message}
                  </p>
                  {submitResult.contactId && (
                    <p className="mt-3 text-xs font-semibold text-slate-500">
                      Reference ID: <code>{submitResult.contactId}</code>
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setSubmitResult({ type: 'idle', message: '', contactId: '' })
                    }
                    className="mt-6 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={values.name}
                        onChange={handleChange('name')}
                        placeholder="Maya Lin"
                        className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none ${
                          fieldErrors.name
                            ? 'border-rose-400 bg-rose-50/40'
                            : 'border-sand-200 bg-sand-50/50 focus:border-brand-500 focus:bg-white'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={values.email}
                        onChange={handleChange('email')}
                        placeholder="you@organization.org"
                        className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none ${
                          fieldErrors.email
                            ? 'border-rose-400 bg-rose-50/40'
                            : 'border-sand-200 bg-sand-50/50 focus:border-brand-500 focus:bg-white'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-topic"
                        className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                      >
                        Inquiry Topic *
                      </label>
                      <select
                        id="contact-topic"
                        value={values.topic}
                        onChange={handleChange('topic')}
                        className="mt-1.5 w-full rounded-xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                      >
                        {CONTACT_TOPICS.map((topic) => (
                          <option key={topic} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.topic && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {fieldErrors.topic}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-org"
                        className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                      >
                        Organization (Optional)
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        value={values.organization}
                        onChange={handleChange('organization')}
                        placeholder="NGO or University Name"
                        className="mt-1.5 w-full rounded-xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                    >
                      Subject *
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={values.subject}
                      onChange={handleChange('subject')}
                      placeholder="How can we help?"
                      className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none ${
                        fieldErrors.subject
                          ? 'border-rose-400 bg-rose-50/40'
                          : 'border-sand-200 bg-sand-50/50 focus:border-brand-500 focus:bg-white'
                      }`}
                    />
                    {fieldErrors.subject && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.subject}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                      >
                        Message *
                      </label>
                      <span className="text-xs text-slate-400">
                        {values.message.trim().length} / 3000
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={values.message}
                      onChange={handleChange('message')}
                      placeholder="Share details about your inquiry, NGO registration, or support request (min 15 characters)..."
                      className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none ${
                        fieldErrors.message
                          ? 'border-rose-400 bg-rose-50/40'
                          : 'border-sand-200 bg-sand-50/50 focus:border-brand-500 focus:bg-white'
                      }`}
                    />
                    {fieldErrors.message && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  {submitResult.type === 'error' && (
                    <p className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{submitResult.message}</span>
                    </p>
                  )}

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:opacity-60"
                    >
                      {submitting ? 'Sending...' : 'Send Message'}
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
