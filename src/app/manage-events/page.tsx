"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiFetch, EventItem } from "@/lib/api";
import { useToast } from "@/components/ToastProvider";

export default function ManageEventsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const toast = useToast();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login?callbackUrl=/manage-events");
      return;
    }

    const email = session.user.email;
    if (!email) return;

    let active = true;

    const fetchMyEvents = async () => {
      try {
        const query = encodeURIComponent(email);
        const res = await apiFetch<{ events?: EventItem[] } | EventItem[]>(
          `/api/events?organizerEmail=${query}`,
          { auth: true },
        );
        if (!active) return;
        const list = Array.isArray(res) ? res : res.events || [];
        setEvents(list);
      } catch (err) {
        if (!active) return;
        toast.error(
          err instanceof Error ? err.message : "Failed to load your events.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchMyEvents();

    return () => {
      active = false;
    };
  }, [session, isPending, router, toast]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await apiFetch(`/api/events/${id}`, {
        method: "DELETE",
        auth: true,
      });
      setEvents((prev) => prev.filter((item) => item._id !== id));
      toast.success("Event deleted.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete event.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
      </div>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Manage My Events
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Review or remove community events you created.
          </p>
        </div>
        <Link
          href="/create-event"
          className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold px-5 py-2.5 text-sm transition"
        >
          + Create Event
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center">
          <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
            You haven&apos;t created any events yet.
          </p>
          <Link
            href="/create-event"
            className="inline-block mt-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5"
          >
            Create Your First Event
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((ev) => (
            <div
              key={ev._id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <span className="inline-block rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-semibold px-3 py-0.5 mb-1.5">
                  {ev.category}
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {ev.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  📍 {ev.location} ·{" "}
                  {new Date(ev.eventDate).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  href={`/events/${ev._id}`}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  View
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(ev._id)}
                  disabled={deletingId === ev._id}
                  className="rounded-xl border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-60 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  {deletingId === ev._id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
