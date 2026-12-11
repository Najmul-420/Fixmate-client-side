import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  CreditCard,
  Layers,
  Loader2,
  ShieldCheck,
  Users,
  Wrench,
  XCircle,
} from "lucide-react";

import { DashboardShell } from "@/components/dashboard-shell";
import {
  BarChart,
  ProfileCard,
  RevenueCard,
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
import { bookingStatusLabels, type BookingStatus } from "@/lib/bookings";
import { serverApi } from "@/lib/server-api";

export const instant = false;

type AdminStats = {
  totalUsers?: number;
  totalTechnicians?: number;
  pendingServices?: number;
  approvedServices?: number;
  totalServices?: number;
  totalBookings?: number;
  paidBookings?: number;
  totalRevenue?: number;
  bookingCounts?: Record<string, number>;
  paymentCounts?: Record<string, number>;
};

type StatsResponse = { data?: AdminStats };

type AdminBooking = {
  id: string;
  serviceTitle?: string;
  customerName?: string;
  technicianName?: string;
  status?: string;
  finalAmount?: number | null;
  paymentStatus?: string;
  createdAt?: string | null;
};

type BookingsResponse = { data?: AdminBooking[]; total?: number };

type AdminService = {
  id: string;
  title?: string;
  category?: string;
  technicianName?: string;
  approvalStatus?: string;
  status?: string;
  basePrice?: number;
  price?: number;
};

type ServicesResponse = { data?: AdminService[]; total?: number };

type ProfileResponse = { data?: { phone?: string; area?: string } };

const bookingOrder: BookingStatus[] = [
  "requested",
  "accepted",
  "in-progress",
  "completed",
  "rejected",
  "cancelled",
];

export default async function AdminDashboardPage() {
  const user = await requireDashboardUser("admin");

  const [statsResult, bookingsResult, servicesResult, profileResult] =
    await Promise.allSettled([
      serverApi<StatsResponse>("/api/admin/stats"),
      serverApi<BookingsResponse>("/api/admin/bookings"),
      serverApi<ServicesResponse>("/api/admin/services?status=pending"),
      serverApi<ProfileResponse>("/api/users/profile"),
    ]);

  const stats =
    statsResult.status === "fulfilled" ? statsResult.value.data ?? {} : {};
  const bookings =
    bookingsResult.status === "fulfilled" ? bookingsResult.value.data ?? [] : [];
  const pendingServices =
    servicesResult.status === "fulfilled" ? servicesResult.value.data ?? [] : [];
  const profile =
    profileResult.status === "fulfilled" ? profileResult.value.data ?? {} : {};

  const bookingCounts = stats.bookingCounts ?? {};
  const paymentCounts = stats.paymentCounts ?? {};

  const totalServiceCount = Number(stats.totalServices) || 0;
  const approvedServiceCount = Number(stats.approvedServices) || 0;
  const pendingServiceCount = Number(stats.pendingServices) || 0;
  const paidBookingCount = Number(stats.paidBookings) || 0;
  const bookingCount = (status: BookingStatus) =>
    Number(bookingCounts[status]) || 0;
  const totalBookingCount =
    Number(stats.totalBookings) ||
    bookingOrder.reduce(
      (sum, status) => sum + bookingCount(status),
      0,
    );

  const bookingChart = bookingOrder.map((status) => ({
    label: bookingStatusLabels[status],
    value: Number(bookingCounts[status]) || 0,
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
  }));

  const paidCount =
    (Number(paymentCounts.paid) || 0) + (Number(paymentCounts.succeeded) || 0);
  const pendingCount = Number(paymentCounts.pending) || 0;
  const failedCount =
    (Number(paymentCounts.failed) || 0) + (Number(paymentCounts.expired) || 0);

  const recentBookings = bookings.slice(0, 5);
  const recentServices = pendingServices.slice(0, 5);

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/admin"
      title="Admin overview"
      description="Monitor users, service approvals, booking activity, and platform revenue from one place."
    >
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total users"
            value={stats.totalUsers ?? 0}
            hint={`${stats.totalTechnicians ?? 0} technicians`}
            icon={Users}
            tone="blue"
          />
          <StatCard
            label="Services"
            value={totalServiceCount}
            hint={`${approvedServiceCount} approved · ${pendingServiceCount} pending`}
            icon={Wrench}
            tone="indigo"
          />
          <StatCard
            label="Bookings"
            value={totalBookingCount}
            hint={`${paidBookingCount} paid`}
            icon={CalendarClock}
            tone="amber"
          />
          <StatCard
            label="Successful payments"
            value={paidCount}
            hint={`${pendingCount} pending · ${failedCount} failed/expired`}
            icon={CreditCard}
            tone="emerald"
          />
        </section>

        <section className="space-y-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Service &amp; booking summary
            </h2>
            <p className="text-sm text-muted-foreground">
              Live counts for service approvals and every booking state.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              label="Total services"
              value={totalServiceCount}
              hint="All service listings"
              icon={Layers}
              tone="indigo"
            />
            <StatCard
              label="Approved services"
              value={approvedServiceCount}
              hint="Visible to customers"
              icon={BadgeCheck}
              tone="emerald"
            />
            <StatCard
              label="Pending services"
              value={pendingServiceCount}
              hint="Awaiting admin review"
              icon={Clock3}
              tone="amber"
            />
            <StatCard
              label="Paid bookings"
              value={paidBookingCount}
              hint="Bookings with payment received"
              icon={CreditCard}
              tone="emerald"
            />
            <StatCard
              label="Requested bookings"
              value={bookingCount("requested")}
              hint="New repair requests"
              icon={ClipboardList}
              tone="blue"
            />
            <StatCard
              label="Accepted bookings"
              value={bookingCount("accepted")}
              hint="Technician accepted"
              icon={CalendarCheck2}
              tone="indigo"
            />
            <StatCard
              label="In progress bookings"
              value={bookingCount("in-progress")}
              hint="Work currently ongoing"
              icon={Loader2}
              tone="amber"
            />
            <StatCard
              label="Completed bookings"
              value={bookingCount("completed")}
              hint="Repair work finished"
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="Rejected bookings"
              value={bookingCount("rejected")}
              hint="Declined by technician"
              icon={XCircle}
              tone="rose"
            />
            <StatCard
              label="Cancelled bookings"
              value={bookingCount("cancelled")}
              hint="Cancelled by customer"
              icon={Ban}
              tone="blue"
            />
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <BarChart
              title="Booking status distribution"
              description="Platform-wide repair request states."
              data={bookingChart}
              emptyMessage="No bookings have been created yet."
            />
          </div>

          <div className="space-y-6">
            <RevenueCard amount={Number(stats.totalRevenue) || 0} />
            <Card className="border-border bg-card/80">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="size-4 text-blue-600" />
                  Admin shortcuts
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Link
                  href="/dashboard/admin/services"
                  className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-sm font-medium transition-colors hover:border-blue-500/40 hover:bg-blue-500/5"
                >
                  Review services
                  <Layers className="size-4 text-blue-600" />
                </Link>
                <Link
                  href="/dashboard/admin/users"
                  className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-sm font-medium transition-colors hover:border-blue-500/40 hover:bg-blue-500/5"
                >
                  Manage users
                  <Users className="size-4 text-indigo-600" />
                </Link>
                <Link
                  href="/dashboard/admin/transactions"
                  className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-sm font-medium transition-colors hover:border-blue-500/40 hover:bg-blue-500/5"
                >
                  Transactions
                  <CreditCard className="size-4 text-emerald-600" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Card className="border-border bg-card/80">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">Pending approvals</CardTitle>
                <CardDescription>
                  Services waiting for an administrator decision.
                </CardDescription>
              </div>
              <Link
                href="/dashboard/admin/services?status=pending"
                className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-300"
              >
                Review all
              </Link>
            </CardHeader>

            <CardContent>
              {recentServices.length === 0 ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
                    <BadgeCheck className="size-5" />
                  </span>
                  <p className="mt-3 font-semibold text-foreground">
                    All caught up
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    No service listings are waiting for approval.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {recentServices.map((service) => (
                    <li
                      key={service.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {service.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {service.category || "General"} ·{" "}
                          {service.technicianName || "Unknown technician"}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className="rounded-full border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      >
                        Pending
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <ProfileCard
              name={user.name}
              email={user.email}
              role={user.role}
              image={user.image}
              phone={profile.phone}
              area={profile.area}
            />

            <BarChart
              title="Payment health"
              description="Payment attempts across the platform."
              data={[
                {
                  label: "Paid",
                  value: paidCount,
                  barClassName: "bg-emerald-500",
                },
                {
                  label: "Pending",
                  value: pendingCount,
                  barClassName: "bg-amber-500",
                },
                {
                  label: "Failed / expired",
                  value: failedCount,
                  barClassName: "bg-red-500",
                },
              ]}
              emptyMessage="No payment attempts recorded yet."
            />
          </div>
        </section>

        <Card className="border-border bg-card/80">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Recent bookings</CardTitle>
              <CardDescription>
                The latest repair requests on the platform.
              </CardDescription>
            </div>
            <Link
              href="/dashboard/admin/bookings"
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline dark:text-blue-300"
            >
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentBookings.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No bookings recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {recentBookings.map((booking) => (
                  <li
                    key={booking.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {booking.serviceTitle || "Repair service"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {booking.customerName || "Customer"} ·{" "}
                        {booking.technicianName || "Unassigned"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="rounded-full capitalize">
                        {booking.status || "unknown"}
                      </Badge>
                      <span className="text-sm font-medium text-foreground">
                        {booking.finalAmount
                          ? `$${Number(booking.finalAmount).toFixed(2)}`
                          : "—"}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
