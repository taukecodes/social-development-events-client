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

const SAMPLE_UPCOMING: EventItem[] = [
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

export default function UpcomingEventsPage() {
  const [events, setEvents] = useState<EventItem[]>(SAMPLE_UPCOMING);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let active = true;

    apiFetch<{ events?: EventItem[] } | EventItem[]>("/api/events")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res.events || [];
        const todayStart = new Date(new Date().toDateString());
        const upcomingOnly = list.filter(
          (item) => new Date(item.eventDate) >= todayStart,
        );
        if (upcomingOnly.length > 0) {
          setEvents(upcomingOnly);
        }
      })
      .catch(() => {
        // Keep sample list if backend is not reachable yet
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesCategory =
        selectedCategory === "All" ||
        ev.category?.toLowerCase() === selectedCategory.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [events, selectedCategory, searchQuery]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-block rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-semibold px-3 py-1 mb-2">
            Upcoming Drives
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            Upcoming Community Events
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
            Find an upcoming initiative by category or search by event name and
            location.
          </p>
        </div>

        <Link
          href="/create-event"
          className="inline-flex items-center justify-center rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold px-5 py-2.5 text-sm transition self-start md:self-auto"
        >
          + Host an Event
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 mb-8 flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        <div className="flex flex-wrap gap-2">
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
                    : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="w-full lg:w-72">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or location..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 animate-pulse"
            />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
            No matching upcoming events found.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try clearing your search or switching to another category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((ev) => (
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

                  <h2 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-1">
                    {ev.title}
                  </h2>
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
  );
}
