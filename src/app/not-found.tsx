"use client";

import { Metadata } from "next";

export const metadata: Metadata = {
  title: "FixMate | Page Not Found",
  description: "The page you are looking for does not exist.",
};

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
      <div className="text-center">
        <div className="w-32 h-32 rounded-3xl bg-destructive/10 mx-auto mb-6 flex items-center justify-center">
          <svg
            className="size-12 text-destructive"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            fill="none"
          >
            <path d="M12 2v20M2 12h20M4.93 4.93l2.83 2.83a1 1 0 0 1 0 1.41l-2.83 2.83a1 1 0 0 1-1.41 0l2.83-2.83a1 1 0 0 1 0-1.41z" />
          </svg>
        </div>

        <h1 className="text-4xl font-bold text-destructive">
          Page Not Found
        </h1>

        <p className="mt-4 text-lg text-muted-foreground">
          The page you are looking for does not exist.
        </p>

        <Button
          onClick={() => {
            if (typeof window !== "undefined") {
              window.history.back();
            }
          }}
          className="mt-6"
        >
          Go Back
        </Button>
      </div>
    </div>
  );
}