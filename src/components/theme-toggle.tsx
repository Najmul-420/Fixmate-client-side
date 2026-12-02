"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => {
    // This runs only on the client, not during SSR
    const prefersDark = typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem("fixmate-theme") : null;
    return saved ? saved === "dark" : prefersDark;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("fixmate-theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("fixmate-theme", "light");
    }
  }, [isDark]);

  return (
    <button
      aria-label="Toggle dark/light theme"
      className="rounded-full bg-[var(--toggle-bg)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={() => setIsDark((prev) => !prev)}
    >
      {isDark ? (
        <svg
          className="size-5"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          fill="none"
          aria-hidden="true"
        >
          <path d="M20.9 19.4a5 5 0 0 1-7.2 1.3L7 14l5.6-5.5a5 5 0 0 1 1.3-7.2L14 7l5.3 5.6a5 5 0 0 1-1.3 7.2Z" />
          <circle cx="3.23" cy="3.23" r="1.2" />
          <circle cx="20.63" cy="20.63" r="1.2" />
        </svg>
      ) : (
        <svg
          className="size-5"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          fill="none"
          aria-hidden="true"
        >
          <path d="M17 21l-5-5a2 2 0 0 0-1.4-1.4h-2a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2m-7-7a2 2 0 0 1-2 2H7" />
          <circle cx="9" cy="9" r="1" />
          <circle cx="15" cy="15" r="1" />
        </svg>
      )}
    </button>
  );
}