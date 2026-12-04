"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [menuOpen, setMenuOpen] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const savedTheme = localStorage.getItem("unitysteps-theme");
    return (
      savedTheme === "dark" ||
      (!savedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("unitysteps-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await signOut();
    router.push("/");
    router.refresh();
  };

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition ${
      pathname === href
        ? "text-teal-700 dark:text-teal-400 font-semibold"
        : "text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-base">
            U
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Unity<span className="text-teal-600 dark:text-teal-400">Steps</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>
          <Link
            href="/upcoming-events"
            className={navLinkClass("/upcoming-events")}
          >
            Upcoming Events
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition cursor-pointer text-sm"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

          {!isPending && session?.user ? (
            <div className="flex items-center gap-2.5" ref={dropdownRef}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 p-1 pr-2.5 hover:bg-slate-50 dark:hover:bg-slate-900 transition cursor-pointer"
                >
                  {session.user.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || "User"}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-8 h-8 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center uppercase">
                      {(session.user.name || session.user.email || "U").charAt(
                        0,
                      )}
                    </span>
                  )}
                  <span className="hidden sm:inline text-xs font-medium text-slate-700 dark:text-slate-200 max-w-[110px] truncate">
                    {session.user.name || "Account"}
                  </span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {session.user.name || "Member"}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {session.user.email}
                      </p>
                    </div>

                    <div className="py-1 flex flex-col">
                      <Link
                        href="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        My Profile
                      </Link>
                      <Link
                        href="/create-event"
                        onClick={() => setMenuOpen(false)}
                        className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Create Event
                      </Link>
                      <Link
                        href="/manage-events"
                        onClick={() => setMenuOpen(false)}
                        className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Manage Events
                      </Link>
                      <Link
                        href="/joined-events"
                        onClick={() => setMenuOpen(false)}
                        className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Joined Events
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-slate-300 dark:border-slate-700 px-4 py-1.5 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-teal-600 hover:bg-teal-700 text-white px-5 py-2 text-sm font-semibold transition"
            >
              Login
            </Link>
          )}
        </div>
      </div>

      <div className="md:hidden border-t border-slate-100 dark:border-slate-900 px-4 py-2 flex items-center justify-center gap-6">
        <Link href="/" className={navLinkClass("/")}>
          Home
        </Link>
        <Link
          href="/upcoming-events"
          className={navLinkClass("/upcoming-events")}
        >
          Upcoming Events
        </Link>
      </div>
    </header>
  );
}
