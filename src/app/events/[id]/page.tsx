"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiFetch, EventItem } from "@/lib/api";

const FALLBACK_BY_ID: Record<string, EventItem> = {
  "sample-1": {
    _id: "sample-1",
    title: "Old Brahmaputra Riverside Cleanup",
    category: "Community Cleanup",
    description:
      "Join local volunteers early in the morning to clear plastic waste and restore riverbanks. Gloves, trash bags, and drinking water will be provided at the starting point.",
    location: "Sherpur Sadar, Mymensingh",
    eventDate: "2027-01-18",
    organizerName: "Tauke & Local Volunteers",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1532996161904-c79ec27c32de?auto=format&fit=crop&w=1000&q=80",
  },
  "sample-2": {
    _id: "sample-2",
    title: "Winter Blanket & Warmth Drive",
    category: "Food & Relief",
    description:
      "Distributing blankets, warm clothes, and dry food parcels to low-income families across nearby villages.",
    location: "Nalitabari, Sherpur",
    eventDate: "2027-01-24",
    organizerName: "UnitySteps Relief Team",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80",
  },
  "sample-3": {
    _id: "sample-3",
    title: "Neighborhood Tree Sapling Drive",
    category: "Tree Plantation",
    description:
      "Planting native shade and fruit saplings along school compounds and community lanes to boost green cover.",
    location: "Jhenaigati, Sherpur",
    eventDate: "2027-02-02",
    organizerName: "Green Steps Collective",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1000&q=80",
  },
};

export default function EventDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = useSession();

  const eventId = params?.id || "";
  const [event, setEvent] = useState<EventItem | null>(
    FALLBACK_BY_ID[eventId] || null,
  );
  const [joining, setJoining] = useState(false);
  const [joined, setJoined] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!eventId || eventId.startsWith("sample-")) return;
    let active = true;

    apiFetch<{ event?: EventItem } | EventItem>(`/api/events/${eventId}`)
      .then((res) => {
        if (!active) return;
        const item =
          "event" in res && res.event ? res.event : (res as EventItem);
        if (item?._id || item?.title) {
          setEvent(item);
        }
      })
      .catch(() => {
        if (active) {
          setErrorMsg("Could not load event details from server.");
        }
      });

    return () => {
      active = false;
    };
  }, [eventId]);

  const handleJoinEvent = async () => {
    setErrorMsg("");
    setStatusMsg("");

    if (!session?.user) {
      router.push(`/login?callbackUrl=/events/${encodeURIComponent(eventId)}`);
      return;
    }

    if (eventId.startsWith("sample-")) {
      setJoined(true);
      setStatusMsg(
        "Preview mode: start your Express backend to save joins to MongoDB.",
      );
      return;
    }

    setJoining(true);
    try {
      await apiFetch(`/api/events/${eventId}/join`, {
        method: "POST",
        auth: true,
        body: JSON.stringify({}),
      });
      setJoined(true);
      setStatusMsg("You have joined this community event!");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to join event.");
    } finally {
      setJoining(false);
    }
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <Link
        href="/upcoming-events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 dark:text-teal-400 hover:underline mb-6"
      >
        ← Back to Upcoming Events
      </Link>

      {!event ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
            {errorMsg || "Loading event details..."}
          </p>
        </div>
      ) : (
        <article className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <img
            src={
              event.thumbnailUrl ||
              "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=80"
            }
            alt={event.title}
            className="w-full h-64 sm:h-80 object-cover"
          />

          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-semibold px-3.5 py-1">
                {event.category}
              </span>
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                📅{" "}
                {new Date(event.eventDate).toLocaleDateString("en-GB", {
                  weekday: "short",
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              {event.title}
            </h1>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
              <span>📍 {event.location}</span>
              {event.organizerName && (
                <span>👤 Host: {event.organizerName}</span>
              )}
            </div>

            <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
              {event.description}
            </p>

            {statusMsg && (
              <div className="rounded-xl border border-teal-200 bg-teal-50 dark:bg-teal-950/50 dark:border-teal-800 px-4 py-3 text-sm font-medium text-teal-800 dark:text-teal-300">
                {statusMsg}
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/50 dark:border-red-900 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
                {errorMsg}
              </div>
            )}

            <div className="pt-3 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleJoinEvent}
                disabled={joining || joined}
                className="rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold px-7 py-3 text-sm transition cursor-pointer"
              >
                {joined
                  ? "Joined Event ✓"
                  : joining
                    ? "Joining..."
                    : session?.user
                      ? "Join Event"
                      : "Login to Join Event"}
              </button>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
