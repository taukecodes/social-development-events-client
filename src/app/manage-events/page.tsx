"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiFetch, EventItem } from "@/lib/api";

export default function ManageEventsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login?callbackUrl=/manage-events");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session?.user?.email) return;
    let active = true;

    const query = encodeURIComponent(session.user.email);
    apiFetch<{ events?: EventItem[] } | EventItem[]>(
      `/api/events?organizerEmail=${query}`,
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
            err instanceof Error ? err.message : "Could not load your events.",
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

  const handleDelete = async (id: string) => {
    setErrorMsg("");
    setDeletingId(id);
    try {
      await apiFetch(`/api/events/${id}`, {
        method: "DELETE",
        auth: true,
      });
      setEvents((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to delete event.",
      );
    } finally {
      setDeletingId(null);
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
            Organizer Dashboard
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Manage Your Events
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Review or remove community events created under{" "}
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {session.user.email}
            </span>
            .
          </p>
        </div>

        <Link
          href="/create-event"
          className="inline-flex items-center justify-center rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold px-5 py-2.5 text-sm transition self-start sm:self-auto"
        >
          + Create Event
        </Link>
      </div>

      {errorMsg && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/50 dark:border-red-900 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 animate-pulse"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
            You haven&apos;t created any events yet.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
            Start a local cleanup, sapling drive, or relief initiative today.
          </p>
          <Link
            href="/create-event"
            className="inline-flex items-center justify-center rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold px-5 py-2.5 text-sm transition"
          >
            Create Your First Event
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Event</th>
                  <th className="py-3.5 px-5">Category</th>
                  <th className="py-3.5 px-5">Location</th>
                  <th className="py-3.5 px-5">Date</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {events.map((ev) => (
                  <tr
                    key={ev._id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                  >
                    <td className="py-4 px-5 font-semibold text-slate-900 dark:text-white">
                      <Link
                        href={`/events/${ev._id}`}
                        className="hover:text-teal-600 dark:hover:text-teal-400"
                      >
                        {ev.title}
                      </Link>
                    </td>
                    <td className="py-4 px-5">
                      <span className="rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-semibold px-2.5 py-0.5">
                        {ev.category}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-slate-600 dark:text-slate-300">
                      {ev.location}
                    </td>
                    <td className="py-4 px-5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {new Date(ev.eventDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap space-x-2">
                      <Link
                        href={`/events/${ev._id}`}
                        className="inline-block rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId === ev._id}
                        onClick={() => handleDelete(ev._id)}
                        className="inline-block rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        {deletingId === ev._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
