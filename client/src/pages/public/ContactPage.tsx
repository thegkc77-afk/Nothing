import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="bg-cream py-14 sm:py-20">
      <PageMeta
        title="Contact — FasalSapna"
        description="Share feedback or questions about the FasalSapna frontend prototype."
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          CONTACT & FEEDBACK
        </span>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Share your thoughts on FasalSapna
        </h1>
        <p className="mt-3 text-base text-ink-secondary">
          This is a frontend-only prototype built for an AgriTech hackathon. No backend server is
          connected yet, so messages submitted below are acknowledged locally without external
          transmission.
        </p>

        <div className="mt-8 rounded-xl border border-border bg-white p-6 sm:p-8">
          {submitted ? (
            <div className="flex flex-col items-start gap-3 py-4">
              <CheckCircle2 className="h-8 w-8 text-status-success" />
              <h2 className="font-heading text-xl font-bold text-ink">
                Thank you, {name}
              </h2>
              <p className="text-sm text-ink-secondary">
                Your feedback on &ldquo;{topic}&rdquo; has been recorded in this local prototype
                session.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                }}
                className="mt-2 min-h-[44px] rounded-md border border-border px-4 py-2 text-sm font-semibold text-forest hover:bg-sage"
              >
                Send another note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-semibold text-ink">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 py-2.5 text-base text-ink focus:border-forest focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-topic" className="block text-sm font-semibold text-ink">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 py-2.5 text-base text-ink focus:border-forest focus:outline-none"
                >
                  <option>General Feedback</option>
                  <option>Farmer Usability</option>
                  <option>Offline / PWA Experience</option>
                  <option>Feature Suggestion</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-msg" className="block text-sm font-semibold text-ink">
                  Message
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your feedback or question..."
                  className="mt-1.5 w-full rounded-md border border-border bg-cream/40 px-3.5 py-2.5 text-base text-ink focus:border-forest focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="min-h-[48px] rounded-md bg-forest px-6 py-3 text-base font-semibold text-white hover:bg-forest-deep"
              >
                Submit Feedback
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
