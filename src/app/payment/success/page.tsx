"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";

import { Button } from "@/components/ui/button";

export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;

    // Verify the payment with the server
    fetch(`/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`, {
      method: "GET",
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;

        if (data.data?.status === "paid") {
          toast.success("Payment successful! Your booking is now confirmed.");
          router.replace("/dashboard/customer/bookings");
        } else {
          toast.info("Payment is still processing. Check your bookings shortly.");
        }
      })
      .catch((err) => {
        console.error("Payment verification failed:", err);
        toast.error("Payment verification failed. Please contact support.");
      });

    return () => {
      cancelled = true;
    };
  }, [sessionId, router]);

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
      <div className="text-center">
        <div className="w-20 h-20 rounded-full bg-blue-500/10 mx-auto mb-6 flex items-center justify-center">
          <svg
            className="size-8 text-blue-500"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            fill="none"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>

        <h1 className="text-3xl font-semibold text-foreground">
          Payment Successful
        </h1>

        <p className="mt-4 text-lg text-muted-foreground">
          Your payment has been verified and your booking is now confirmed.
        </p>

        <Button
          onClick={() => router.replace("/dashboard/customer/bookings")}
          className="mt-6"
        >
          Go to Dashboard
        </Button>
      </div>
    </div>
  );
}
