"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";

import { Button } from "@/components/ui/button";

export default function PaymentCancelPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Show cancellation message, no DB changes
    toast.info(
      "Your payment was cancelled. You can try again anytime from your dashboard."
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
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
      <div className="text-center">
        <div className="w-20 h-20 rounded-gray-300 mx-auto mb-6 flex items-center justify-center">
          <svg
            className="size-8 text-gray-400"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            fill="none"
          >
            <path d="M12 2v20M2 12h20M4.93 4.93l2.83 2.83a1 1 0 0 1 0 1.41l-2.83 2.83a1 1 0 0 1-1.41 0l2.83-2.83a1 1 0 0 1 0-1.41z" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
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