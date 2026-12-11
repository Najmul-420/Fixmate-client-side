import Link from "next/link";
import {
  BadgeCheck,
  CalendarCheck2,
  CircleDollarSign,
  ClipboardList,
  Inbox,
  LayoutGrid,
  Wrench,
} from "lucide-react";

import { CustomerBookingsList } from "@/components/customer-bookings-list";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  BarChart,
  ProfileCard,
  StatCard,
} from "@/components/dashboard-stats";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import {
  bookingStatusBadge,
  bookingStatusLabels,
  formatFinalAmount,
  formatPreferredDate,
  type BookingRecord,
  type BookingStatus,
} from "@/lib/bookings";
import { serverApi } from "@/lib/server-api";

export const instant = false;

type BookingResponse = {
  data?: BookingRecord[];
  total?: number;
};

type PaymentRow = {
  amount?: number;
  paymentStatus?: string;
  status?: string;
};

type PaymentResponse = {
  data?: PaymentRow[];
};

type ProfileResponse = {
  data?: {
    phone?: string;
    area?: string;
  };
};

const emptyStatusCounts: Record<BookingStatus, number> = {
  requested: 0,
  accepted: 0,
  "in-progress": 0,
  completed: 0,
  rejected: 0,
  cancelled: 0,
};

export default async function CustomerDashboardPage() {
  const user = await requireDashboardUser("customer");

  const [bookingsResult, paymentsResult, profileResult] = await Promise.allSettled([
    serverApi<BookingResponse>("/api/bookings/my"),
    serverApi<PaymentResponse>("/api/payments/history?limit=50"),
    serverApi<ProfileResponse>("/api/users/profile"),
  ]);

  const bookings =
    bookingsResult.status === "fulfilled" ? bookingsResult.value.data ?? [] : [];
  const payments =
    paymentsResult.status === "fulfilled" ? paymentsResult.value.data ?? [] : [];
  const profile =
    profileResult.status === "fulfilled" ? profileResult.value.data ?? {} : {};

  const statusCounts = { ...emptyStatusCounts };
  for (const booking of bookings) {
    if (booking.status in statusCounts) {
      statusCounts[booking.status] += 1;
    }
  }

  const activeCount =
    statusCounts.requested + statusCounts.accepted + statusCounts["in-progress"];
  const completedCount = statusCounts.completed;
  const totalPaid = payments
    .filter(
      (payment) =>
        payment.paymentStatus === "paid" || payment.status === "succeeded",
    )
    .reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);

  const chartData = (Object.keys(statusCounts) as BookingStatus[]).map(
    (status) => ({
      label: bookingStatusLabels[status],
      value: statusCounts[status],
      barClassName:
        status === "requested"
          ? "bg-blue-500"
          : status === "accepted"
            ? "bg-indigo-500"
            : status === "in-progress"
              ? "bg-amber-500"
              : status === "completed"
                ? "bg-emerald-500"
                : status === "rejected"
                  ? "bg-red-500"
                  : "bg-zinc-400",
    }),
  );

  const recent = bookings.slice(0, 3);
  const loaded = bookingsResult.status === "fulfilled";

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/customer"
      title={`Welcome back, ${user.name?.split(" ")[0] || "there"}`}
      description="Track your repair requests, follow their progress, and pay securely after completion."
    >
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total bookings"
            value={bookings.length}
            hint="Every repair request you have made"
            icon={ClipboardList}
            tone="blue"
          />
          <StatCard
            label="Active requests"
            value={activeCount}
            hint="Requested, accepted, or in progress"
            icon={Wrench}
            tone="indigo"
          />
          <StatCard
            label="Completed repairs"
            value={completedCount}
            hint="Ready to pay or already paid"
            icon={BadgeCheck}
            tone="emerald"
          />
          <StatCard
            label="Total paid"
            value={`$${totalPaid.toFixed(2)}`}
            hint="Verified payments only"
            icon={CircleDollarSign}
            tone="amber"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <BarChart
              title="Booking status breakdown"
              description="A live snapshot of your repair requests."
              data={chartData}
              emptyMessage="Request a repair to see your status chart."
            />

            <Card className="border-border bg-card/80">
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Recent requests</CardTitle>
                  <CardDescription>Your three latest bookings.</CardDescription>
                </div>
                <Link
                  href="/dashboard/customer/bookings"
                  className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-300"
                >
                  View all
                </Link>
              </CardHeader>

              <CardContent>
                {!loaded ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    Bookings could not be loaded right now.
                  </p>
                ) : recent.length === 0 ? (
                  <div className="flex flex-col items-center py-8 text-center">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                      <Inbox className="size-5" />
                    </span>
                    <p className="mt-3 font-semibold text-foreground">
                      No bookings yet
                    </p>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                      Browse approved services and send your first repair
                      request.
                    </p>
                    <Link
                      href="/services"
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] px-5 py-2 text-sm font-medium text-white"
                    >
                      <LayoutGrid className="size-4" />
                      Browse services
                    </Link>
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {recent.map((booking) => (
                      <li
                        key={booking.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {booking.serviceTitle}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatPreferredDate(booking.preferredDate)} ·{" "}
                            {formatFinalAmount(booking.finalAmount)}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className={`rounded-full ${bookingStatusBadge(booking.status)}`}
                        >
                          {bookingStatusLabels[booking.status]}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <ProfileCard
              name={user.name}
              email={user.email}
              role={user.role}
              image={user.image}
              phone={profile.phone}
              area={profile.area}
            />

            <Card className="border-border bg-card/80">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <CalendarCheck2 className="size-4 text-emerald-600" />
                  Quick actions
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Link
                  href="/services"
                  className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-sm font-medium transition-colors hover:border-blue-500/40 hover:bg-blue-500/5"
                >
                  Browse services
                  <LayoutGrid className="size-4 text-blue-600" />
                </Link>
                <Link
                  href="/dashboard/customer/bookings"
                  className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-sm font-medium transition-colors hover:border-blue-500/40 hover:bg-blue-500/5"
                >
                  Manage bookings
                  <ClipboardList className="size-4 text-blue-600" />
                </Link>
                <Link
                  href="/dashboard/customer/payments"
                  className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-sm font-medium transition-colors hover:border-blue-500/40 hover:bg-blue-500/5"
                >
                  Payment history
                  <CircleDollarSign className="size-4 text-emerald-600" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">
              Latest booking details
            </h2>
          </div>
          {loaded && recent.length > 0 ? (
            <CustomerBookingsList bookings={recent} />
          ) : (
            <Card className="border-border bg-card/80">
              <CardContent className="p-6 text-sm text-muted-foreground">
                {loaded
                  ? "Your booking details will appear here after your first request."
                  : "Live booking details are temporarily unavailable."}
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
