
export type CustomerPayment = {
  id: string;
  transactionId: string;
  bookingId: string;
  bookingTitle: string;
  technicianName: string;
  amount: number;
  currency: string;
  date: string | null;
  status: string;
};

export async function getCustomerPaymentHistory(): Promise<CustomerPayment[]> {
  const response = await fetch("/api/payments/history", {
    method: "GET",
    cache: "no-store",
    credentials: "include",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      payload?.message ||
      payload?.error ||
      "Could not load payment history."
    );
  }

  const rows = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.data?.payments)
      ? payload.data.payments
      : [];

  return rows.map((payment: any) => ({
    id: String(payment.id ?? ""),
    transactionId:
      payment.transactionId || payment.stripeSessionId || payment.id || "",
    bookingId: String(payment.bookingId ?? ""),
    bookingTitle: payment.serviceTitle || payment.bookingTitle || "Repair service",
    technicianName: payment.technicianName || "—",
    amount: Number(payment.amount) || 0,
    currency: String(payment.currency || "usd").toUpperCase(),
    date: payment.paidAt || payment.date || null,
    status:
      payment.paymentStatus ||
      (payment.status === "succeeded" ? "paid" : payment.status) ||
      "pending",
  }));
}
