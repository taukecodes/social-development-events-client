"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ToastProvider";

interface ProfilePayload {
  name?: string;
  email?: string;
  address?: string;
  image?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const toast = useToast();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login?callbackUrl=/profile");
      return;
    }

    let active = true;
    const sessionName = session.user.name || "";
    const emailQuery = encodeURIComponent(session.user.email || "");

    const loadProfile = async () => {
      if (active && sessionName) {
        setName(sessionName);
      }

      if (!emailQuery) return;

      try {
        const res = await apiFetch<{ user?: ProfilePayload } & ProfilePayload>(
          `/api/profile?email=${emailQuery}`,
          { auth: true },
        );
        if (!active) return;
        const data = "user" in res && res.user ? res.user : res;
        if (data?.name) setName(data.name);
        if (data?.address) setAddress(data.address);
      } catch {
        // Keep session values if profile endpoint has no extra record yet
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [session, isPending, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.email) return;

    setSaving(true);
    setStatusMsg("");
    setErrorMsg("");

    try {
      await apiFetch("/api/profile", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          email: session.user.email,
          name: name.trim(),
          address: address.trim(),
        }),
      });
      setStatusMsg("Profile updated successfully.");
      toast.success("Profile updated successfully.");
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to update profile.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (isPending || !session?.user) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-14">
        <div className="h-64 rounded-3xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
      </div>
    );
  }

  return (
    <section className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          {session.user.image ? (
            <img
              src={session.user.image}
              alt={name || "User"}
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="h-14 w-14 rounded-full bg-teal-600 text-white font-bold text-xl flex items-center justify-center">
              {(name || session.user.email || "U").charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              My Profile
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage your display name and location details.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Email (Read-only)
            </label>
            <input
              type="email"
              readOnly
              value={session.user.email || ""}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="City / District"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          {statusMsg && (
            <div className="rounded-xl border border-teal-200 bg-teal-50 dark:bg-teal-950/60 dark:border-teal-800 px-4 py-2.5 text-sm font-medium text-teal-800 dark:text-teal-200">
              {statusMsg}
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/60 dark:border-red-900 px-4 py-2.5 text-sm font-medium text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold px-6 py-2.5 text-sm transition cursor-pointer"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </section>
  );
}
