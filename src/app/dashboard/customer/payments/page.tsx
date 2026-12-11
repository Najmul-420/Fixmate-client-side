import Link from "next/link";

import {
  DashboardDataError,
  EmptyTable,
} from "@/components/dashboard-states";
import { DashboardShell } from "@/components/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import { serverApi } from "@/lib/server-api";

export const instant = false;

type CustomerPayment = {
  id: string;
  bookingId: string;
  serviceTitle: string;
  technicianName: string;
  technicianEmail?: string;
  amount: number;
  currency: string;
  transactionId: string | null;
  stripeSessionId?: string | null;
  paymentStatus?: string;
  status: string;
  paidAt?: string | null;
  date: string | null;
};

type PaymentsResponse = {
  success?: boolean;
  data?: CustomerPayment[];
  total?: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type SearchParams = Record<string, string | string[] | undefined>;

const PAGE_SIZE = 10;

const paymentHeaders = [
  "Transaction",
  "Service",
  "Technician",
  "Amount",
  "Date",
  "Status",
];

function formatAmount(amount: number, currency: string) {
  const code = (currency || "USD").toUpperCase();

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    }).format(Number.isFinite(amount) ? amount : 0);
  } catch {
    return `${code} ${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`;
  }
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function paymentStatusVariant(
  status: string,
): "success" | "muted" | "destructive" | "default" {
  switch (status.toLowerCase()) {
    case "paid":
    case "succeeded":
      return "success";
    case "pending":
    case "processing":
      return "muted";
    case "failed":
    case "expired":
    case "cancelled":
    case "canceled":
      return "destructive";
    default:
      return "default";
  }
}

function paymentStatusLabel(status: string) {
  if (!status) return "Pending";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

export default async function CustomerPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireDashboardUser("customer");
  const raw = await searchParams;

  const parsedPage = typeof raw.page === "string" ? Number(raw.page) : NaN;
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage > 0
      ? Math.floor(parsedPage)
      : 1;

  let payments: CustomerPayment[] = [];
  let pagination = {
    page: requestedPage,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  };
  let loadFailed = false;

  try {
    const response = await serverApi<PaymentsResponse>(
      `/api/payments/history?page=${requestedPage}&limit=${PAGE_SIZE}`,
    );

    payments = Array.isArray(response.data) ? response.data : [];
    pagination = {
      page: response.pagination?.page ?? requestedPage,
      limit: response.pagination?.limit ?? PAGE_SIZE,
      total: response.pagination?.total ?? response.total ?? payments.length,
      totalPages:
        response.pagination?.totalPages ??
        (payments.length > 0 ? 1 : 0),
    };
  } catch (error) {
    console.error("Failed to load customer payments.", error);
    loadFailed = true;
  }

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/customer/payments"
      title="Payments"
      description="Review every payment attempt tied to your bookings. Successful, pending, and expired transactions all appear here."
    >
      <div className="space-y-5">
        {loadFailed ? (
          <DashboardDataError feature="Payment history" />
        ) : payments.length === 0 ? (
          <EmptyTable
            title="No payments yet"
            description="Your payment transactions will appear here after you pay for a completed booking."
            columns={paymentHeaders.length}
            headers={paymentHeaders}
          />
        ) : (
          <Card className="border-border bg-card/80">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    {paymentHeaders.map((header) => (
                      <TableHead key={header}>{header}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => {
                    const status =
                      payment.paymentStatus || payment.status || "pending";
                    const transactionId = payment.transactionId;

                    return (
                      <TableRow key={payment.id}>
                        <TableCell>
                          {transactionId ? (
                            <span
                              className="font-medium text-foreground"
                              title={transactionId}
                            >
                              {transactionId.length > 20
                                ? `${transactionId.slice(0, 20)}…`
                                : transactionId}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>

                        <TableCell>
                          <p className="font-medium text-foreground">
                            {payment.serviceTitle || "Repair service"}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Booking: {payment.bookingId || "—"}
                          </p>
                        </TableCell>

                        <TableCell className="text-muted-foreground">
                          {payment.technicianName || "—"}
                        </TableCell>

                        <TableCell className="font-semibold text-foreground">
                          {formatAmount(payment.amount, payment.currency)}
                        </TableCell>

                        <TableCell className="text-muted-foreground">
                          {formatDate(payment.date || payment.paidAt)}
                        </TableCell>

                        <TableCell>
                          <Badge variant={paymentStatusVariant(status)}>
                            {paymentStatusLabel(status)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {!loadFailed && pagination.totalPages > 1 ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {pagination.page > 1 ? (
              <Link
                href={`/dashboard/customer/payments?page=${pagination.page - 1}`}
                className="rounded-full border border-border bg-card/80 px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:border-blue-500/40 hover:text-foreground"
              >
                Previous
              </Link>
            ) : (
              <span className="rounded-full border border-border/60 px-4 py-1.5 text-sm text-muted-foreground/50">
                Previous
              </span>
            )}

            <span className="text-sm text-muted-foreground">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            {pagination.page < pagination.totalPages ? (
              <Link
                href={`/dashboard/customer/payments?page=${pagination.page + 1}`}
                className="rounded-full border border-border bg-card/80 px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:border-blue-500/40 hover:text-foreground"
              >
                Next
              </Link>
            ) : (
              <span className="rounded-full border border-border/60 px-4 py-1.5 text-sm text-muted-foreground/50">
                Next
              </span>
            )}
          </div>
        ) : null}
      </div>
    </DashboardShell>
  );
}
