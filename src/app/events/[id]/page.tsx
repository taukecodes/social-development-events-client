"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiFetch, EventItem } from "@/lib/api";
import { useToast } from "@/components/ToastProvider";

export default function EventDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const toast = useToast();

  const eventId = params?.id || "";

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(eventId));
  const [joining, setJoining] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [joined, setJoined] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!eventId) return;

    let active = true;

    const loadEventDetails = async () => {
      try {
        const res = await apiFetch<{ event?: EventItem } | EventItem>(
          `/api/events/${eventId}`,
        );
        if (!active) return;
        const item =
          "event" in res && res.event ? res.event : (res as EventItem);
        setEvent(item || null);
        setErrorMsg("");
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load event details.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadEventDetails();

    return () => {
      active = false;
    };
  }, [eventId]);

  useEffect(() => {
    if (!session?.user?.email || !eventId) return;

    let active = true;
    const query = encodeURIComponent(session.user.email);

    apiFetch<{ events?: EventItem[] } | EventItem[]>(
      `/api/events/joined?email=${query}`,
      { auth: true },
    )
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res.events || [];
        const alreadyJoined = list.some((item) => item._id === eventId);
        if (alreadyJoined) {
          setJoined(true);
        }
      })
      .catch(() => {
        // Ignore if joined list isn't available yet
      });

    return () => {
      active = false;
    };
  }, [session?.user?.email, eventId]);

  const handleJoinEvent = async () => {
    setErrorMsg("");
    setStatusMsg("");

    if (!session?.user) {
      toast.info("Please sign in to join this event.");
      router.push(`/login?callbackUrl=/events/${eventId}`);
      return;
    }

    setJoining(true);
    try {
      await apiFetch(`/api/events/${eventId}/join`, {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          userEmail: session.user.email,
          userName: session.user.name || session.user.email,
        }),
      });
      setJoined(true);
      setStatusMsg("You have joined this community event!");
      toast.success("You have joined this community event!");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to join this event.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setJoining(false);
    }
  };

  const handleCancelJoin = async () => {
    setErrorMsg("");
    setStatusMsg("");

    if (!session?.user) {
      router.push(`/login?callbackUrl=/events/${eventId}`);
      return;
    }

    setCancelling(true);
    try {
      await apiFetch(`/api/events/${eventId}/leave`, {
        method: "DELETE",
        auth: true,
        body: JSON.stringify({
          userEmail: session.user.email,
        }),
      });
      setJoined(false);
      setStatusMsg("Your participation in this event has been cancelled.");
      toast.info("Your participation in this event has been cancelled.");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to cancel event join.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <div className="h-80 rounded-3xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
          Event not found
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
          {errorMsg || "This event may have been removed or is unavailable."}
        </p>
        <Link
          href="/upcoming-events"
          className="inline-flex rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold px-5 py-2.5 text-sm"
        >
          Back to Upcoming Events
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(event.eventDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-6 sm:p-9 shadow-sm">
        <span className="inline-block rounded-full bg-teal-600 text-white text-xs font-semibold px-3.5 py-1">
          {event.category}
        </span>

        <h1 className="mt-4 text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {event.title}
        </h1>

        <div className="mt-4 space-y-1.5 text-sm sm:text-base text-slate-700 dark:text-slate-300">
          <p>
            <span className="font-bold text-slate-900 dark:text-white">
              Location:
            </span>{" "}
            {event.location}
          </p>
          <p>
            <span className="font-bold text-slate-900 dark:text-white">
              Date:
            </span>{" "}
            {formattedDate}
          </p>
          {event.organizerName && (
            <p>
              <span className="font-bold text-slate-900 dark:text-white">
                Organizer:
              </span>{" "}
              {event.organizerName}
            </p>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            About this event
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
            {event.description}
          </p>
        </div>

        {statusMsg && (
          <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50 dark:bg-teal-950/60 dark:border-teal-800 px-4 py-3 text-sm font-medium text-teal-800 dark:text-teal-200">
            {statusMsg}
          </div>
        )}

        {errorMsg && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/60 dark:border-red-900 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        <div className="mt-7 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleJoinEvent}
              disabled={joining || cancelling || joined}
              className={`rounded-xl px-6 py-2.5 text-sm font-semibold transition ${
                joined
                  ? "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-default"
                  : "bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white cursor-pointer"
              }`}
            >
              {joined
                ? "Already Joined"
                : joining
                  ? "Joining..."
                  : session?.user
                    ? "Join Event"
                    : "Login to Join Event"}
            </button>

            {joined && (
              <button
                type="button"
                onClick={handleCancelJoin}
                disabled={cancelling}
                className="rounded-xl border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-60 font-semibold px-4 py-2.5 text-sm transition cursor-pointer"
              >
                {cancelling ? "Cancelling..." : "Cancel Join"}
              </button>
            )}
          </div>

          <div>
            <Link
              href="/joined-events"
              className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              View my joined events →
            </Link>
          </div>
        </div>
      </article>
    </section>
  );
}
