"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch, EventItem } from "@/lib/api";

const FALLBACK_EVENTS: EventItem[] = [
  {
    _id: "sample-1",
    title: "Old Brahmaputra Riverside Cleanup",
    category: "Community Cleanup",
    description:
      "Join local volunteers early in the morning to clear plastic waste and restore riverbanks.",
    location: "Sherpur Sadar, Mymensingh",
    eventDate: "2027-01-18",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1532996161904-c79ec27c32de?auto=format&fit=crop&w=900&q=80",
  },
  {
    _id: "sample-2",
    title: "Winter Blanket & Warmth Drive",
    category: "Food & Relief",
    description:
      "Distributing blankets, warm clothes, and dry food parcels to low-income families.",
    location: "Nalitabari, Sherpur",
    eventDate: "2027-01-24",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80",
  },
  {
    _id: "sample-3",
    title: "Neighborhood Tree Sapling Drive",
    category: "Tree Plantation",
    description:
      "Planting native shade and fruit saplings along school compounds and community lanes.",
    location: "Jhenaigati, Sherpur",
    eventDate: "2027-02-02",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=900&q=80",
  },
];

const FEATURE_CARDS = [
  {
    badge: "01 · Local First",
    title: "Spot real needs nearby",
    desc: "Browse cleanups, tree plantations, blood drives, and relief work organized right around your district.",
  },
  {
    badge: "02 · Easy Hosting",
    title: "Launch a drive in minutes",
    desc: "Pick a date, set the location, and rally dependable neighbors without messy group-chat coordination.",
  },
  {
    badge: "03 · Verified Action",
    title: "Track participation cleanly",
    desc: "Join upcoming events with one click, manage what you host, and stay on top of your commitments.",
  },
];

export default function HomePage() {
  const [events, setEvents] = useState<EventItem[]>(FALLBACK_EVENTS);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ events?: EventItem[] } | EventItem[]>("/api/events")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res.events || [];
        const upcoming = list
          .filter(
            (item) =>
              new Date(item.eventDate) >= new Date(new Date().toDateString()),
          )
          .slice(0, 6);
        if (upcoming.length > 0) {
          setEvents(upcoming);
        }
      })
      .catch(() => {
        // Keep fallback cards when backend isn't running yet
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <div className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 dark:border-slate-800/80 bg-gradient-to-br from-teal-50 via-white to-amber-50/50 dark:from-slate-900 dark:via-slate-950 dark:to-teal-950/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-600/10 dark:bg-teal-400/10 border border-teal-600/20 dark:border-teal-400/20 px-3.5 py-1 text-xs font-semibold text-teal-800 dark:text-teal-300">
              UnitySteps · Community Action Hub
            </span>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-slate-900 dark:text-white">
              Small neighborhood steps build{" "}
              <span className="text-teal-600 dark:text-teal-400">
                lasting local change
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Plan community cleanups, tree plantations, winter relief drives,
              and youth workshops—or show up with your neighbors to make them
              happen.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/upcoming-events"
                className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-3 text-sm transition shadow-sm"
              >
                Explore Upcoming Events
              </Link>
              <Link
                href="/create-event"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold px-6 py-3 text-sm transition"
              >
                Create an Event
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-md">
              <img
                src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=80"
                alt="Volunteers working together in the community"
                className="w-full h-64 sm:h-72 object-cover rounded-2xl"
              />
              <div className="mt-4 flex items-center justify-between px-1">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Active Drives
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Open to local volunteers weekly
                  </p>
                </div>
                <span className="rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-semibold px-3 py-1">
                  Free to Join
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            How It Works
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Built for practical grassroots action
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURE_CARDS.map((card) => (
            <div
              key={card.badge}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-6 hover:border-teal-500/50 transition"
            >
              <span className="inline-block text-xs font-semibold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/70 px-2.5 py-1 rounded-md mb-4">
                {card.badge}
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {card.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {card.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Upcoming Events Preview */}
      <section className="border-y border-slate-200/70 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/30 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Get Involved
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                Upcoming Community Events
              </h2>
            </div>
            <Link
              href="/upcoming-events"
              className="text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              View all events →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => (
              <article
                key={ev._id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <img
                    src={
                      ev.thumbnailUrl ||
                      "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=80"
                    }
                    alt={ev.title}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-semibold px-3 py-0.5">
                        {ev.category}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(ev.eventDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-1">
                      {ev.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                      📍 {ev.location}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2.5 line-clamp-2">
                      {ev.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <Link
                    href={`/events/${ev._id}`}
                    className="block w-full text-center rounded-xl bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-700 text-white text-sm font-semibold py-2.5 transition"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Impact + Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-block rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-semibold px-3 py-1">
            Community Pulse
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Weekly alerts for drives happening near you
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl">
            Get a concise digest of weekend cleanups, saplings drives, and
            urgent local relief calls—zero spam.
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6">
            {subscribed ? (
              <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
                You&apos;re subscribed to UnitySteps weekly community alerts.
              </p>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold px-5 py-2.5 text-sm transition cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
