"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

  const removeToast = useCallback((id: number) => {
    const timer = timersRef.current[id];
    if (timer) {
      clearTimeout(timer);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "success") => {
      const cleanMessage = message.trim();
      if (!cleanMessage) return;

      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [
        ...prev.slice(-3),
        { id, message: cleanMessage, type },
      ]);

      timersRef.current[id] = setTimeout(() => {
        removeToast(id);
      }, 3200);
    },
    [removeToast],
  );

  useEffect(() => {
    const currentTimers = timersRef.current;
    return () => {
      Object.values(currentTimers).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const success = useCallback(
    (message: string) => showToast(message, "success"),
    [showToast],
  );
  const error = useCallback(
    (message: string) => showToast(message, "error"),
    [showToast],
  );
  const info = useCallback(
    (message: string) => showToast(message, "info"),
    [showToast],
  );

  return (
    <ToastContext.Provider value={{ showToast, success, error, info }}>
      {children}

      {/* Floating Toast Container */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      >
        {toasts.map((item) => {
          const badgeStyle =
            item.type === "error"
              ? "border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 text-red-700 dark:text-red-300"
              : item.type === "info"
                ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                : "border-teal-200 dark:border-teal-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white";

          const icon =
            item.type === "error" ? "✕" : item.type === "info" ? "ℹ" : "✓";

          const iconColor =
            item.type === "error"
              ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
              : item.type === "info"
                ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                : "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300";

          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-lg backdrop-blur-sm transition-all ${badgeStyle}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${iconColor}`}
                >
                  {icon}
                </span>
                <p className="text-sm font-medium leading-snug break-words">
                  {item.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeToast(item.id)}
                aria-label="Close notification"
                className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 px-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
