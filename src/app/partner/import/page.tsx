'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useSession } from 'next-auth/react';
import axios from 'axios';

export default function PartnerImport() {
  const { data: session } = useSession();
  const [url, setUrl] = useState('');
  const [scraping, setScraping] = useState(false);
  const [eventData, setEventData] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [scrapeError, setScrapeError] = useState('');
  const [submitError, setSubmitError] = useState('');

  async function handleScrape() {
    if (!url) return;
    setScraping(true);
    setScrapeError('');
    try {
      const { data } = await axios.post('/api/import', { url });
      setEventData(data);
    } catch {
      /*
        ── FIX: Replace alert() with an inline error message.
        alert() is inaccessible — it steals focus unpredictably and cannot be
        styled. An inline <p role="alert"> is announced immediately by screen
        readers via the live region, stays in context, and respects the user's
        assistive technology.  WCAG 4.1.3 – Status Messages.
      */
      setScrapeError('Could not fetch event details. Please enter details manually.');
      setEventData({ title: '', description: '', location: '', date: '', source_url: url });
    }
    setScraping(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    const { error } = await supabase.from('partner_events').insert([{
      ...eventData,
      org_id: session?.user?.id,
      status: 'pending',
    }]);

    if (!error) {
      setSubmitted(true);
    } else {
      // Inline error instead of alert() — same reason as above
      setSubmitError(`Could not submit event: ${error.message}`);
    }
    setSubmitting(false);
  }

  if (submitted) {
    return (
      /*
        role="status" on the success container ensures the confirmation message
        is announced by screen readers when this view replaces the form.
        WCAG 4.1.3 – Status Messages.
      */
      <div className="p-8 text-center" role="status" aria-live="polite">
        <h1 className="text-2xl font-bold text-green-600 mb-4">Event Submitted!</h1>
        <p>Your event has been sent to Carol for review. You&rsquo;ll be notified once it&rsquo;s live.</p>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-8 text-blue-600 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Submit another event
        </button>
      </div>
    );
  }

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Import Partner Event</h1>

      {!eventData ? (
        /*
          ── FIX: Associate the label with the input via htmlFor/id.
          Without this pairing, screen readers announce only the placeholder
          text (if at all) and users cannot click the label to focus the input.
          WCAG 1.3.1 – Info and Relationships; 3.3.2 – Labels or Instructions.
        */
        <div className="space-y-4">
          <label htmlFor="event-url" className="block text-sm font-medium text-gray-700">
            Paste Event URL
            <span className="text-gray-500 font-normal"> (GivePulse, Eventbrite, etc.)</span>
          </label>
          <input
            id="event-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.givepulse.com/event/..."
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-describedby={scrapeError ? 'scrape-error' : undefined}
          />

          {/* Inline error with role="alert" — announced immediately on appearance */}
          {scrapeError && (
            <p id="scrape-error" role="alert" className="text-sm text-red-600">
              {scrapeError}
            </p>
          )}

          <button
            onClick={handleScrape}
            disabled={scraping || !url}
            className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
            aria-busy={scraping}
          >
            {scraping ? 'Analyzing URL…' : 'Fetch Event Details'}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6" noValidate aria-label="Event details form">

          {submitError && (
            <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">
              {submitError}
            </p>
          )}

          <div>
            {/* htmlFor="event-title" ties this label to the input below */}
            <label htmlFor="event-title" className="block text-sm font-medium text-gray-700">
              Event Title <span aria-hidden="true" className="text-red-500">*</span>
              <span className="sr-only">(required)</span>
            </label>
            <input
              id="event-title"
              type="text"
              value={eventData.title}
              onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              aria-required="true"
            />
          </div>

          <div>
            <label htmlFor="event-date" className="block text-sm font-medium text-gray-700">
              Date &amp; Time <span aria-hidden="true" className="text-red-500">*</span>
              <span className="sr-only">(required)</span>
            </label>
            <input
              id="event-date"
              type="datetime-local"
              value={eventData.date}
              onChange={(e) => setEventData({ ...eventData, date: e.target.value })}
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              aria-required="true"
            />
          </div>

          <div>
            <label htmlFor="event-location" className="block text-sm font-medium text-gray-700">
              Location
            </label>
            <input
              id="event-location"
              type="text"
              value={eventData.location}
              onChange={(e) => setEventData({ ...eventData, location: e.target.value })}
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="event-description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="event-description"
              rows={4}
              value={eventData.description}
              onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="flex-1 bg-green-600 text-white p-3 rounded-lg hover:bg-green-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800"
            >
              {submitting ? 'Submitting…' : 'Submit for Review'}
            </button>
            <button
              type="button"
              onClick={() => setEventData(null)}
              className="px-6 py-3 border rounded-lg hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
