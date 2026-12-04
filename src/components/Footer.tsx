import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <Link href="/" className="flex items-center gap-2.5 mb-3">
            <span className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-base">
              U
            </span>
            <span className="text-lg font-bold text-slate-900 dark:text-white">
              Unity
              <span className="text-teal-600 dark:text-teal-400">Steps</span>
            </span>
          </Link>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xs leading-relaxed">
            Connecting neighbors to organize cleanups, tree plantations, and
            local relief drives across Bangladesh.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li>
              <Link
                href="/"
                className="hover:text-teal-600 dark:hover:text-teal-400"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/upcoming-events"
                className="hover:text-teal-600 dark:hover:text-teal-400"
              >
                Upcoming Events
              </Link>
            </li>
            <li>
              <Link
                href="/create-event"
                className="hover:text-teal-600 dark:hover:text-teal-400"
              >
                Host an Event
              </Link>
            </li>
            <li>
              <Link
                href="/login"
                className="hover:text-teal-600 dark:hover:text-teal-400"
              >
                Member Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Take Action Today
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
            Step up for a cause near you—plant a tree, clean a park, or donate
            essentials.
          </p>
          <Link
            href="/upcoming-events"
            className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline"
          >
            Browse all drives →
          </Link>
        </div>
      </div>

      <div className="border-t border-slate-200/70 dark:border-slate-900 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} UnitySteps Community Platform. All rights
        reserved.
      </div>
    </footer>
  );
}
