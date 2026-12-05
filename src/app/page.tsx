"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiFetch, EventItem } from "@/lib/api";

const CATEGORIES = [
  "All",
  "Community Cleanup",
  "Tree Plantation",
  "Food & Relief",
  "Blood & Health",
  "Youth & Education",
];

export default function HomePage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    let active = true;

    const loadEvents = async () => {
      try {
        const res = await apiFetch<{ events?: EventItem[] } | EventItem[]>(
          "/api/events",
        );
        if (!active) return;
        const list = Array.isArray(res) ? res : res.events || [];
        setEvents(list);
      } catch {
        if (active) {
          setEvents([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadEvents();

    return () => {
      active = false;
    };
  }, []);

  const visibleEvents = useMemo(() => {
    const filtered =
      selectedCategory === "All"
        ? events
        : events.filter(
            (ev) =>
              ev.category?.toLowerCase() === selectedCategory.toLowerCase(),
          );
    return filtered.slice(0, 6);
  }, [events, selectedCategory]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-teal-50/70 via-white to-white dark:from-teal-950/30 dark:via-slate-950 dark:to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="inline-block rounded-full bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 text-xs font-semibold px-3.5 py-1">
              Hope Horizon · Community Action Hub
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Small local actions.{" "}
              <span className="text-teal-600 dark:text-teal-400">
                Lasting neighborhood change.
              </span>
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Discover community cleanups, tree plantations, relief drives, and
              volunteer initiatives near you—or organize your own drive in
              minutes.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/upcoming-events"
                className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-3 text-sm transition"
              >
                Explore Events
              </Link>
              <Link
                href="/create-event"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold px-6 py-3 text-sm transition"
              >
                Host an Event
              </Link>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=80"
              alt="Community volunteers working together"
              className="w-full h-72 sm:h-88 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Featured / Upcoming Events Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Upcoming Drives
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Filter by cause and jump into a local initiative.
            </p>
          </div>
          <Link
            href="/upcoming-events"
            className="text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline"
          >
            View all events →
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition cursor-pointer ${
                  active
                    ? "bg-teal-600 text-white"
                    : "bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading events...
          </div>
        ) : visibleEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
              No events found right now.
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Create a new community event to see it listed here.
            </p>
            <Link
              href="/create-event"
              className="inline-block mt-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5 transition"
            >
              + Create Event
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleEvents.map((ev) => (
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
                    <div className="flex items-center justify-between gap-2 mb-2">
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
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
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
                    className="block w-full text-center rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold py-2.5 transition"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Newsletter Section */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Stay updated on local drives
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-md mx-auto">
            Get a weekly digest of upcoming cleanups, relief drives, and
            volunteer opportunities.
          </p>

          {subscribed ? (
            <div className="mt-5 inline-block rounded-xl bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 px-5 py-3 text-sm font-medium text-teal-800 dark:text-teal-300">
              You&apos;re subscribed to Hope Horizon weekly community alerts.
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="mt-5 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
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
      </section>
    </div>
  );
}
