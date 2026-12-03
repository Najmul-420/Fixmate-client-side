"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import { Button } from "@/components/ui/button";

function PaymentCancelContent() {
  const router = useRouter();

  useEffect(() => {
    // Show cancellation message, no DB changes
    toast.info(
      "Your payment was cancelled. You can try again anytime from your dashboard.",
    );
  }, []);

  // Navigate back after a moment
  useEffect(() => {
    const timeout = setTimeout(() => {
      router.replace("/dashboard/customer/bookings");
    }, 3000);
    return () => clearTimeout(timeout);
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="text-center">
        <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-amber-500/10">
          <svg
            className="size-8 text-amber-500"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            fill="none"
          >
            <path d="M12 8v5" strokeLinecap="round" />
            <circle cx="12" cy="16.5" r="0.5" fill="currentColor" stroke="none" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        </div>

        <h1 className="text-3xl font-semibold text-foreground">
          Payment Cancelled
        </h1>

        <p className="mt-4 text-lg text-muted-foreground">
          Your payment was cancelled. No charges were applied.
        </p>

        <Button
          onClick={() => router.replace("/dashboard/customer/bookings")}
          className="mt-6"
        >
          Go to Bookings
        </Button>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading…
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
