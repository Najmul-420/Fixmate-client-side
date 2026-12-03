"use client";

import { useEffect, useState } from "react";
import { Sun } from "lucide-react";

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
      type="button"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="flex size-9 items-center justify-center rounded-full bg-[var(--toggle-bg)] text-foreground transition-colors duration-200 hover:text-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={() => setIsDark((prev) => !prev)}
    >
      <Sun className="size-5" aria-hidden="true" />
    </button>
  );
}
