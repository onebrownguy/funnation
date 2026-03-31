'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

const DEV_MOCK_PENDING = [
  {
    id: 'p1',
    title: 'East Austin Community Mural Project',
    description: 'A weekend mural painting event partnering local artists with youth volunteers to beautify the Cesar Chavez corridor.',
    date: '2026-05-10T09:00:00',
    location: 'Cesar Chavez St, Austin TX',
    submitted_at: '2026-04-01T14:22:00',
    partner_orgs: { name: 'Austin Arts Alliance', logo_url: null },
  },
  {
    id: 'p2',
    title: 'Senior Tech Help Day',
    description: 'Volunteers help senior citizens set up smartphones, tablets, and video calling apps. Shifts of 2 hours available throughout the day.',
    date: '2026-05-17T10:00:00',
    location: 'St. David\'s Community Center, Austin TX',
    submitted_at: '2026-04-02T09:10:00',
    partner_orgs: { name: 'AgeTech Austin', logo_url: null },
  },
  {
    id: 'p3',
    title: 'Food Bank Sorting Drive',
    description: 'Help sort and pack food donations at the Central Texas Food Bank warehouse. No experience needed — just wear comfortable shoes.',
    date: '2026-05-24T08:00:00',
    location: 'Central Texas Food Bank, Austin TX',
    submitted_at: '2026-04-03T16:45:00',
    partner_orgs: { name: 'Central Texas Food Bank', logo_url: null },
  },
];

export default function AdminQueue() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectNotes, setRejectNotes] = useState('');

  // Focus the textarea when the modal opens (WCAG 2.4.3 – Focus Order)
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // Keep a ref to the button that opened the modal so we can restore focus on close
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      setEvents(DEV_MOCK_PENDING);
      setLoading(false);
      return;
    }
    if (status === 'loading') return;
    if (!session || session.user?.role !== 'admin') {
      router.replace('/');
      return;
    }
    fetchEvents();
  }, [status, session]);

  // Move focus into the modal when it opens
  useEffect(() => {
    if (rejectTarget) {
      textareaRef.current?.focus();
    } else {
      // Return focus to the trigger button when modal closes (WCAG 2.4.3)
      triggerRef.current?.focus();
    }
  }, [rejectTarget]);

  // Trap focus inside the modal with Escape-to-close (WCAG 2.1.2 – No Keyboard Trap)
  function handleModalKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      setRejectTarget(null);
      setRejectNotes('');
    }
  }

  async function fetchEvents() {
    setLoading(true);
    const { data, error } = await supabase
      .from('partner_events')
      .select('*, partner_orgs(name, logo_url)')
      .eq('status', 'pending')
      .order('submitted_at', { ascending: false });

    if (!error) setEvents(data || []);
    setLoading(false);
  }

  async function updateStatus(eventId: string, status: string, notes?: string) {
    const { error } = await supabase
      .from('partner_events')
      .update({ status, review_notes: notes, reviewed_by: session?.user?.id })
      .eq('id', eventId);

    if (!error) {
      setEvents(events.filter(e => e.id !== eventId));
    }
  }

  async function handleRejectSubmit() {
    if (!rejectTarget) return;
    await updateStatus(rejectTarget, 'rejected', rejectNotes);
    setRejectTarget(null);
    setRejectNotes('');
  }

  if (status === 'loading' || loading) {
    return <div className="p-8" role="status" aria-live="polite">Loading queue…</div>;
  }
  if (process.env.NODE_ENV !== 'development' && (!session || session.user?.role !== 'admin')) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-8 max-w-4xl mx-auto">
      {/* Skip link for keyboard users (WCAG 2.4.1) */}
      <a
        href="#event-queue"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-blue-700 focus:px-4 focus:py-2 focus:rounded focus:shadow-lg focus:font-medium"
      >
        Skip to event queue
      </a>

      <h1 className="text-3xl font-bold mb-8">Admin Approval Queue</h1>

      <section id="event-queue" aria-live="polite" aria-label="Pending events">
        {events.length === 0 ? (
          <p className="text-gray-500" role="status">No pending events to review.</p>
        ) : (
          <ul className="space-y-6 list-none">
            {events.map((event) => (
              <li key={event.id}>
                <article
                  className="border rounded-lg p-6 bg-white shadow-sm"
                  aria-label={`Pending event: ${event.title}`}
                >
                  <div className="flex items-center gap-4 mb-4">
                    {event.partner_orgs?.logo_url && (
                      <Image
                        src={event.partner_orgs.logo_url}
                        alt={`${event.partner_orgs.name} logo`}
                        width={48}
                        height={48}
                        className="rounded"
                      />
                    )}
                    <div>
                      {/* h2 is correct here — admin queue page-level heading is h1 */}
                      <h2 className="text-xl font-semibold text-gray-900">{event.title}</h2>
                      <p className="text-sm text-gray-600">By {event.partner_orgs?.name}</p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 gap-4 text-sm mb-4">
                    <div>
                      <dt className="font-semibold inline">Date: </dt>
                      <dd className="inline">
                        <time dateTime={event.date}>{new Date(event.date).toLocaleDateString()}</time>
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold inline">Location: </dt>
                      <dd className="inline">{event.location}</dd>
                    </div>
                  </dl>

                  <p className="text-gray-700 mb-6">{event.description}</p>

                  <div className="flex gap-4" role="group" aria-label={`Actions for ${event.title}`}>
                    <button
                      onClick={() => updateStatus(event.id, 'live')}
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800"
                      aria-label={`Approve and publish: ${event.title}`}
                    >
                      Approve and Publish
                    </button>
                    <button
                      onClick={() => updateStatus(event.id, 'rejected')}
                      className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
                      aria-label={`Reject: ${event.title}`}
                    >
                      Reject
                    </button>
                    <button
                      ref={(el) => {
                        if (rejectTarget === event.id) triggerRef.current = el;
                      }}
                      onClick={(e) => {
                        triggerRef.current = e.currentTarget;
                        setRejectTarget(event.id);
                      }}
                      className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                      aria-label={`Request edits for: ${event.title}`}
                      aria-haspopup="dialog"
                    >
                      Request Edits
                    </button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/*
        WCAG 2.1.2 – No Keyboard Trap: Escape closes the modal.
        WCAG 2.4.3 – Focus Order: focus moves to textarea on open,
                     returns to trigger button on close.
        WCAG 4.1.2 – Name, Role, Value: role="dialog", aria-modal="true",
                     aria-labelledby connects the dialog to its heading.
      */}
      {rejectTarget && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          role="presentation"
          onClick={() => { setRejectTarget(null); setRejectNotes(''); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            aria-describedby="modal-desc"
            className="bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-xl"
            onKeyDown={handleModalKeyDown}
            // Stop backdrop clicks from closing when clicking inside the dialog
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="modal-title" className="font-bold text-lg mb-1">Request Edits</h2>
            <p id="modal-desc" className="text-sm text-gray-500 mb-3">
              Describe what changes are needed. The partner will be notified.
            </p>

            <label htmlFor="reject-notes" className="sr-only">
              Feedback notes for partner
            </label>
            <textarea
              id="reject-notes"
              ref={textareaRef}
              value={rejectNotes}
              onChange={(e) => setRejectNotes(e.target.value)}
              placeholder="Describe what changes are needed…"
              rows={4}
              className="w-full border rounded p-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-required="true"
            />

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => { setRejectTarget(null); setRejectNotes(''); }}
                className="px-4 py-2 border rounded hover:bg-gray-50 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectSubmit}
                disabled={!rejectNotes.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                aria-disabled={!rejectNotes.trim()}
              >
                Send Feedback
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
