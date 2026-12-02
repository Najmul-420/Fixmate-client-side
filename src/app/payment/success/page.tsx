import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (sessionId) {
      // Verify the payment with the server
      fetch(`/api/payments/verify?session_id=${sessionId}`, {
        method: "GET",
        credentials: "include",
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.data?.status === "paid") {
            toast.success("Payment successful! Your booking is now confirmed.");
            const router = useRouter();
            router.replace("/dashboard/customer/bookings");
          }
        })
        .catch((err) => {
          console.error("Payment verification failed:", err);
          toast.error("Payment verification failed. Please contact support.");
        });
    }
  }, [sessionId]);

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
            <path d="M12 2v20M2 12h20M4.93 4.93l2.83 2.83a1 1 0 0 1 0 1.41l-2.83 2.83a1 1 0 0 1-1.41 0l2.83-2.83a1 1 0 0 1 0-1.41z" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        <h1 className="text-3xl font-semibold text-foreground">
          Payment Successful
        </h1>

        <p className="mt-4 text-lg text-muted-foreground">
          Your payment has been verified and your booking is now confirmed.
        </p>

        <Button
          onClick:()
        >
          Go to Dashboard
        </Button>
      </div>
    </div>
  );
}