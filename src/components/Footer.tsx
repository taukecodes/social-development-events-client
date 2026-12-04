import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <img
              src="/serve%20community%20logo.jpg"
              alt="Hope Horizon logo"
              className="h-8 w-8 rounded-lg object-cover border border-slate-200 dark:border-slate-800 bg-white"
            />
            <span className="text-base font-extrabold text-slate-900 dark:text-white">
              Hope Horizon
            </span>
          </Link>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs">
            Empowering neighbors to organize cleanups, tree plantations, relief
            drives, and local community action.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            Navigation
          </h3>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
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
                Create an Event
              </Link>
            </li>
            <li>
              <Link
                href="/manage-events"
                className="hover:text-teal-600 dark:hover:text-teal-400"
              >
                Manage Events
              </Link>
            </li>
            <li>
              <Link
                href="/joined-events"
                className="hover:text-teal-600 dark:hover:text-teal-400"
              >
                Joined Events
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            Community
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Built for grassroots volunteers and organizers working together for
            a cleaner, kinder neighborhood.
          </p>
        </div>
      </div>

      <div className="border-t border-slate-200/80 dark:border-slate-800/80 py-4 px-4 sm:px-6 text-center text-xs text-slate-500 dark:text-slate-400">
        © {new Date().getFullYear()} Hope Horizon. All rights reserved.
      </div>
    </footer>
  );
}
