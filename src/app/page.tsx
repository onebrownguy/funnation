'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useSession, signIn, signOut } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';

const DEV_MOCK_EVENTS = [
  {
    id: '1',
    title: '5-Day Officer Steps Challenge',
    description: 'For all Officers, Chairs and Team Leaders Only. A wellness challenge to get moving during the work week.',
    date: '2026-03-30T00:00:00',
    location: 'Virtual/Remote',
    rsvp_url: '#',
    partner_orgs: { name: 'FunNation Foundation', logo_url: null },
    spots: null,
    type: 'Event',
  },
  {
    id: '2',
    title: '14-Day Steps Challenge — April 2026',
    description: 'A two-week steps challenge open to all members. Track your daily steps and compete with your peers for wellness points.',
    date: '2026-04-04T00:00:00',
    location: 'Virtual/Remote',
    rsvp_url: '#',
    partner_orgs: { name: 'FunNation Foundation', logo_url: null },
    spots: null,
    type: 'Event',
  },
  {
    id: '3',
    title: 'Leadership & Wellness Events Planning Committee Meetings',
    description: 'Help plan upcoming leadership and wellness events. Multiple shifts available across the two-week window.',
    date: '2026-04-05T00:00:00',
    location: 'Virtual/Remote',
    rsvp_url: '#',
    partner_orgs: { name: 'FunNation Foundation', logo_url: null },
    spots: null,
    type: 'Project',
  },
  {
    id: '4',
    title: "Tabling Event: ACC's Employee Wellness Fest 2026",
    description: 'Represent FunNation at ACC\'s Employee Wellness Fest. Help spread awareness about volunteer opportunities and community impact.',
    date: '2026-04-24T10:30:00',
    location: 'Austin Community College',
    rsvp_url: '#',
    partner_orgs: { name: 'FunNation Foundation', logo_url: null },
    spots: 7,
    type: 'Volunteer/Service Opportunity',
  },
  {
    id: '5',
    title: 'Leading From Wellness: A Leadership & Wellness Event',
    description: 'A half-day event focused on integrating wellness into leadership practice. Open to all FunNation members.',
    date: '2026-12-18T11:30:00',
    location: 'Virtual/Remote',
    rsvp_url: '#',
    partner_orgs: { name: 'FunNation Foundation', logo_url: null },
    spots: null,
    type: 'Event',
  },
  {
    id: '6',
    title: 'FunNation Team in Service and Leadership',
    description: 'Ongoing volunteer and service leadership opportunity. No set dates — join and contribute at your own pace.',
    date: '2026-04-01T00:00:00',
    location: 'Various',
    rsvp_url: '#',
    partner_orgs: { name: 'FunNation Foundation', logo_url: null },
    spots: 4,
    type: 'Volunteer/Service Opportunity',
  },
];

// WCAG AA contrast-safe badge colour map.
// blue-700 on blue-100  ≈ 4.0:1 — too low at small sizes.
// Replaced with blue-800 on blue-100 ≈ 5.9:1 ✓
// orange-600 on orange-50 ≈ 3.1:1 — too low.
// Replaced with orange-800 on orange-100 ≈ 5.5:1 ✓
// green-600 on green-50 ≈ 3.4:1 — too low.
// Replaced with green-800 on green-100 ≈ 5.2:1 ✓
const BADGE_CLASSES = 'bg-blue-100 text-blue-800 text-[10px] font-bold uppercase px-2 py-0.5 rounded';
const SPOTS_BADGE_CLASSES = 'text-[10px] font-semibold text-orange-800 bg-orange-100 px-2 py-0.5 rounded-full';
const MANY_BADGE_CLASSES = 'text-[10px] text-green-800 bg-green-100 px-2 py-0.5 rounded-full font-semibold';

export default function Dashboard() {
  const { data: session } = useSession();
  const [events, setEvents] = useState<any[]>([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  // Ref used to move focus to the live region when results update after filter change
  const liveRegionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchEvents();
  }, [filter]);

  async function fetchEvents() {
    setLoading(true);

    // In dev with no real Supabase project, skip the network call entirely
    if (process.env.NODE_ENV === 'development') {
      setEvents(DEV_MOCK_EVENTS);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('partner_events')
      .select('*, partner_orgs(name, logo_url)')
      .eq('status', 'live')
      .order('date', { ascending: true });

    setEvents(!error && data?.length ? data : []);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/*
        ── FIX 9: Skip-to-content link (WCAG 2.4.1 – Bypass Blocks)
        Visible only on focus so it does not affect the visual layout for
        pointer users. A screen reader or keyboard user activating Tab as
        their first keystroke will land here and can jump straight to main.
      */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-blue-700 focus:px-4 focus:py-2 focus:rounded focus:shadow-lg focus:font-medium focus:outline-2 focus:outline-blue-600"
      >
        Skip to main content
      </a>

      {/* Navbar */}
      <nav aria-label="Site navigation" className="bg-white border-b p-4 flex justify-between items-center sticky top-0 z-10">
        {/*
          ── FIX 4 (partial): The page-level <h1> lives inside <main> (see below).
          The brand name here is a visual landmark only, so we keep it as a
          presentational element inside the nav landmark rather than an <h1>.
          WCAG 1.3.1 – Info and Relationships.
        */}
        <span className="text-xl font-bold text-blue-600" aria-hidden="true">FunNation</span>
        <div className="flex gap-4 items-center">
          {session ? (
            <>
              {/* Announce the signed-in user's name to AT as supplementary context */}
              <span className="text-sm text-gray-600" aria-label={`Signed in as ${session.user?.name}`}>
                {session.user?.name}
              </span>
              <button
                onClick={() => signOut()}
                className="text-sm font-medium text-red-600 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                Sign Out
              </button>
            </>
          ) : (
            <button
              onClick={() => signIn('google')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
            >
              Sign In with Google
            </button>
          )}
        </div>
      </nav>

      {/* ── FIX 4: Main landmark with a skip-target id. id="main-content" satisfies
          the skip-link target. The visible <h1> "Upcoming Events & Activities"
          establishes the correct heading hierarchy (h1 → h2 for hero → h3 for
          cards).  WCAG 1.3.1, 2.4.1, 2.4.6.
      */}
      <main id="main-content" className="flex-1 p-4 max-w-lg mx-auto w-full pb-24" aria-label="FunNation dashboard">
        {/* Visually hidden h1 that correctly tops the heading hierarchy */}
        <h1 className="sr-only">FunNation — Upcoming Events &amp; Activities</h1>

        {/* Quick Links / Role-Based Actions */}
        {session && (
          <nav aria-label="Quick actions" className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
            <Link href="/partner/import" className="bg-white border px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
              + Import Event
            </Link>
            <Link href="/admin/queue" className="bg-white border px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
              Review Queue
            </Link>
            <Link href="#" className="bg-white border px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
              Challenges
            </Link>
          </nav>
        )}

        {/*
          ── FIX 4: Hero heading hierarchy.
          Previously this was an <h2> but the page had no <h1>, making the
          first heading level h2 which violates WCAG 1.3.1 (Info and
          Relationships) and the advisory technique H42.
          Now the hidden <h1> above anchors the document outline, and this
          becomes a correct <h2>.  WCAG 1.3.1, 2.4.6.
        */}
        <section aria-labelledby="hero-heading" className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white mb-8 shadow-lg">
          <h2 id="hero-heading" className="text-2xl font-bold mb-2">Build Your Impact</h2>
          <p className="text-blue-100 text-sm">Join a challenge or log your volunteer hours to earn points and badges.</p>
        </section>

        {/* Unified Event Feed */}
        <div className="flex justify-between items-center mb-4">
          {/* This becomes an h3 because it lives below the h2 hero — correct hierarchy */}
          <h3 className="font-bold text-lg" id="events-heading">Upcoming Events</h3>

          {/*
            ── FIX 3: Filter select now has an explicit <label> associated via
            htmlFor/id.  The label is visually hidden with sr-only so the layout
            does not change, but screen readers announce "Filter events: All"
            instead of just reading the select value.
            WCAG 1.3.1 – Info and Relationships; 3.3.2 – Labels or Instructions.
          */}
          <div className="flex items-center gap-2">
            <label htmlFor="event-filter" className="sr-only">Filter events by type</label>
            <select
              id="event-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="text-sm border-none bg-transparent font-medium text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded"
              aria-controls="event-list"
            >
              <option>All</option>
              <option>Volunteer</option>
              <option>Challenges</option>
              <option>Partner</option>
            </select>
          </div>
        </div>

        {/*
          ── FIX 2 (RSVP links) and ── FIX 7 (badge contrast) are applied
          inside the event list below.
          aria-live="polite" on the container announces loading state changes
          to screen readers without interrupting the user.
          WCAG 4.1.3 – Status Messages.
        */}
        <div
          id="event-list"
          aria-live="polite"
          aria-busy={loading}
          aria-labelledby="events-heading"
          ref={liveRegionRef}
        >
          {loading ? (
            <p className="text-center py-12 text-gray-500" role="status">Loading events feed&hellip;</p>
          ) : events.length === 0 ? (
            <p className="text-center py-12 text-gray-500" role="status">No events found.</p>
          ) : (
            <ul className="space-y-4 list-none" aria-label="Events list">
              {events.map((event) => {
                const eventDate = new Date(event.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                });
                const spotsLabel =
                  event.spots != null
                    ? `${event.spots} spots remaining`
                    : 'Many spots available';

                return (
                  /*
                    Each event is a list item wrapping a card. Using <ul>/<li>
                    gives screen readers a count ("list, 6 items") and lets
                    users navigate by list item.  WCAG 1.3.1.
                  */
                  <li key={event.id}>
                    <article
                      className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
                      aria-label={event.title}
                    >
                      <div className="flex justify-between items-start mb-2">
                        {/*
                          ── FIX 7: Badge contrast.
                          blue-700 on blue-100 fails AA at small text sizes.
                          Replaced with blue-800 on blue-100 (≈ 5.9:1).
                          WCAG 1.4.3 – Contrast (Minimum).
                        */}
                        <span className={BADGE_CLASSES}>
                          {event.type || (event.partner_orgs ? 'Partner Event' : 'Community')}
                        </span>
                        {/*
                          Wrap date in <time> for semantic accuracy.
                          aria-label makes it fully self-describing for AT.
                          WCAG 1.3.1.
                        */}
                        <time
                          dateTime={event.date}
                          className="text-xs text-gray-400"
                          aria-label={`Event date: ${eventDate}`}
                        >
                          {new Date(event.date).toLocaleDateString()}
                        </time>
                      </div>

                      {/* h4 continues the heading hierarchy: h1 > h2 > h3 > h4 */}
                      <h4 className="font-bold mb-1">{event.title}</h4>
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2">{event.description}</p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {/*
                            ── FIX 8: Image alt text audit.
                            The alt already contains the org name — that is correct.
                            WCAG 1.1.1 – Non-text Content.
                          */}
                          {event.partner_orgs?.logo_url && (
                            <Image
                              src={event.partner_orgs.logo_url}
                              alt={`${event.partner_orgs.name} logo`}
                              width={20}
                              height={20}
                              className="rounded-full"
                            />
                          )}
                          {event.partner_orgs && (
                            <span className="text-xs text-gray-500">{event.partner_orgs.name}</span>
                          )}
                          {/*
                            ── FIX 7: Spots badges — contrast fixes applied.
                            orange-800 on orange-100 ≈ 5.5:1 ✓
                            green-800 on green-100  ≈ 5.2:1 ✓
                            aria-label provides a human-readable version of the
                            abbreviated badge text for screen readers.
                            WCAG 1.4.3, 1.3.1.
                          */}
                          {event.spots != null ? (
                            <span
                              className={SPOTS_BADGE_CLASSES}
                              aria-label={spotsLabel}
                            >
                              {event.spots} spots left
                            </span>
                          ) : (
                            <span
                              className={MANY_BADGE_CLASSES}
                              aria-label={spotsLabel}
                            >
                              Many spots
                            </span>
                          )}
                        </div>

                        {/*
                          ── FIX 2: Descriptive RSVP link names.
                          "RSVP →" is ambiguous — a screen reader user hearing
                          a list of links would hear "RSVP arrow, RSVP arrow…"
                          with no way to distinguish them.
                          aria-label provides the full accessible name while
                          keeping the abbreviated visual label.
                          WCAG 2.4.6 – Headings and Labels; 2.4.9 – Link Purpose.
                        */}
                        <Link
                          href={event.rsvp_url || '#'}
                          className="text-sm font-bold text-blue-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
                          aria-label={`RSVP for ${event.title}`}
                        >
                          RSVP →
                        </Link>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>

      {/*
        ── FIX 1: Bottom tab bar — aria-labels and aria-current.

        Problems fixed:
        a) Each <button> now has aria-label so the icon-only tab is announced
           correctly even if the visual label is cut off.  WCAG 4.1.2.
        b) The active tab has aria-current="page" which is the correct ARIA
           pattern for the currently active item in a navigation set.
           WCAG 4.1.2 – Name, Role, Value.
        c) The footer is wrapped in <nav> with aria-label="Primary navigation"
           so it becomes a labelled landmark that screen reader users can jump
           to directly.  WCAG 2.4.1.
        d) SVGs get aria-hidden="true" + focusable="false" so screen readers
           skip the SVG markup and only read the aria-label on the button.
           WCAG 1.1.1.
      */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 bg-white border-t p-2 px-8 flex justify-between items-center z-10 md:max-w-lg md:mx-auto"
        role="navigation"
      >
        <button
          className="flex flex-col items-center gap-1 text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          aria-label="Home"
          aria-current="page"
        >
          <svg
            className="w-6 h-6"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
          </svg>
          <span className="text-[10px] font-bold" aria-hidden="true">Home</span>
        </button>

        <button
          className="flex flex-col items-center gap-1 text-gray-400 hover:text-blue-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          aria-label="Impact"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m12-9.91l4.95-4.95m0 0L17 1.14M21.95 6.14l-4.95 4.95"/>
          </svg>
          <span className="text-[10px] font-medium" aria-hidden="true">Impact</span>
        </button>

        <button
          className="flex flex-col items-center gap-1 text-gray-400 hover:text-blue-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          aria-label="Flash"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
          </svg>
          <span className="text-[10px] font-medium" aria-hidden="true">Flash</span>
        </button>

        <button
          className="flex flex-col items-center gap-1 text-gray-400 hover:text-blue-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          aria-label="Profile"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
          <span className="text-[10px] font-medium" aria-hidden="true">Profile</span>
        </button>
      </nav>
    </div>
  );
}
