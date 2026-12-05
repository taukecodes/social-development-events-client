"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiFetch, EventItem } from "@/lib/api";

export default function JoinedEventsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login?callbackUrl=/joined-events");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session?.user?.email) return;
    let active = true;

    const query = encodeURIComponent(session.user.email);
    apiFetch<{ events?: EventItem[] } | EventItem[]>(
      `/api/events/joined?email=${query}`,
      { auth: true },
    )
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res.events || [];
        setEvents(list);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "Could not load joined events.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [session?.user?.email]);

  const handleCancelEvent = async (eventId: string) => {
    if (!session?.user?.email) return;
    setErrorMsg("");
    setStatusMsg("");
    setCancellingId(eventId);

    try {
      await apiFetch(`/api/events/${eventId}/leave`, {
        method: "DELETE",
        auth: true,
        body: JSON.stringify({
          userEmail: session.user.email,
        }),
      });
      setEvents((prev) => prev.filter((item) => item._id !== eventId));
      setStatusMsg("Event participation cancelled.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to cancel event.",
      );
    } finally {
      setCancellingId(null);
    }
  };

  if (isPending || !session?.user) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
        Checking session...
      </div>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="inline-block rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-semibold px-3 py-1 mb-2">
            Volunteer Log
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Joined Community Events
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Events you have signed up to join with{" "}
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {session.user.email}
            </span>
            .
          </p>
        </div>

        <Link
          href="/upcoming-events"
          className="inline-flex items-center justify-center rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold px-5 py-2.5 text-sm transition self-start sm:self-auto"
        >
          Browse More Events
        </Link>
      </div>

      {statusMsg && (
        <div className="mb-6 rounded-xl border border-teal-200 bg-teal-50 dark:bg-teal-950/50 dark:border-teal-800 px-4 py-3 text-sm font-medium text-teal-800 dark:text-teal-200">
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/50 dark:border-red-900 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 animate-pulse"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
            You haven&apos;t joined any events yet.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
            Explore upcoming local drives and join one that fits your schedule.
          </p>
          <Link
            href="/upcoming-events"
            className="inline-flex items-center justify-center rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold px-5 py-2.5 text-sm transition"
          >
            Explore Upcoming Events
          </Link>
        </div>
      ) : (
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

              <div className="px-5 pb-5 flex items-center gap-2">
                <Link
                  href={`/events/${ev._id}`}
                  className="flex-1 text-center rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold py-2.5 transition"
                >
                  View Event
                </Link>
                <button
                  type="button"
                  disabled={cancellingId === ev._id}
                  onClick={() => handleCancelEvent(ev._id)}
                  className="rounded-xl border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-60 text-sm font-semibold px-3.5 py-2.5 transition cursor-pointer"
                >
                  {cancellingId === ev._id ? "..." : "Cancel"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
