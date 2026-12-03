import Link from "next/link";
import {
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  Hourglass,
  Layers,
  PlusCircle,
  Wrench,
} from "lucide-react";

import { DashboardShell } from "@/components/dashboard-shell";
import {
  BarChart,
  ProfileCard,
  StatCard,
} from "@/components/dashboard-stats";
import { TechnicianRequestsBoard } from "@/components/technician-requests-board";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import {
  bookingStatusLabels,
  type BookingRecord,
  type BookingStatus,
} from "@/lib/bookings";
import { serverApi } from "@/lib/server-api";

export const instant = false;

type BookingResponse = {
  data?: BookingRecord[];
  total?: number;
};

type ServiceRow = {
  id: string;
  approvalStatus?: string;
  status?: string;
};

type ServiceResponse = {
  data?: ServiceRow[];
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

export default async function TechnicianDashboardPage() {
  const user = await requireDashboardUser("technician");

  const [bookingsResult, servicesResult, profileResult] = await Promise.allSettled([
    serverApi<BookingResponse>("/api/bookings/technician"),
    serverApi<ServiceResponse>("/api/technician/services"),
    serverApi<ProfileResponse>("/api/users/profile"),
  ]);

  const bookings =
    bookingsResult.status === "fulfilled" ? bookingsResult.value.data ?? [] : [];
  const services =
    servicesResult.status === "fulfilled" ? servicesResult.value.data ?? [] : [];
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

  const serviceStats = { pending: 0, approved: 0, rejected: 0 };
  for (const service of services) {
    const status = service.approvalStatus ?? service.status ?? "pending";
    if (status === "approved") serviceStats.approved += 1;
    else if (status === "rejected") serviceStats.rejected += 1;
    else serviceStats.pending += 1;
  }

  const bookingChart = (Object.keys(statusCounts) as BookingStatus[]).map(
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
  const bookingsLoaded = bookingsResult.status === "fulfilled";

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/technician"
      title={`Technician workspace · ${user.name?.split(" ")[0] || "FixMate"}`}
      description="Manage incoming service requests, keep your listings current, and track completed jobs."
    >
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Assigned jobs"
            value={bookings.length}
            hint="Every booking assigned to you"
            icon={ClipboardList}
            tone="blue"
          />
          <StatCard
            label="Active jobs"
            value={activeCount}
            hint="Requested, accepted, or in progress"
            icon={Wrench}
            tone="indigo"
          />
          <StatCard
            label="Completed jobs"
            value={completedCount}
            hint="Work you have finished"
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            label="Pending approval"
            value={serviceStats.pending}
            hint={`${serviceStats.approved} approved listings`}
            icon={Hourglass}
            tone="amber"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <BarChart
              title="Assigned job statuses"
              description="Where your current workload stands."
              data={bookingChart}
              emptyMessage="New customer requests will appear here."
            />

            <BarChart
              title="Listing approval"
              description="Approval state of the services you offer."
              data={[
                {
                  label: "Approved",
                  value: serviceStats.approved,
                  barClassName: "bg-emerald-500",
                },
                {
                  label: "Pending",
                  value: serviceStats.pending,
                  barClassName: "bg-amber-500",
                },
                {
                  label: "Rejected",
                  value: serviceStats.rejected,
                  barClassName: "bg-red-500",
                },
              ]}
              emptyMessage="Add a service to start building your catalogue."
            />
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
                  <Layers className="size-4 text-blue-600" />
                  Quick actions
                </CardTitle>
                <CardDescription>
                  {services.length} listing{services.length === 1 ? "" : "s"} in
                  your catalogue.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Link
                  href="/dashboard/technician/requests"
                  className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-sm font-medium transition-colors hover:border-blue-500/40 hover:bg-blue-500/5"
                >
                  View service requests
                  <ClipboardList className="size-4 text-blue-600" />
                </Link>
                <Link
                  href="/dashboard/technician/my-services"
                  className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-sm font-medium transition-colors hover:border-blue-500/40 hover:bg-blue-500/5"
                >
                  Manage my services
                  <Wrench className="size-4 text-indigo-600" />
                </Link>
                <Link
                  href="/dashboard/technician/add-service"
                  className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-sm font-medium transition-colors hover:border-blue-500/40 hover:bg-blue-500/5"
                >
                  Add a new service
                  <PlusCircle className="size-4 text-emerald-600" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <BadgeCheck className="size-5 text-blue-600" />
              Latest requests
            </h2>
            <Link
              href="/dashboard/technician/requests"
              className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-300"
            >
              View all
            </Link>
          </div>

          {bookingsLoaded ? (
            recent.length > 0 ? (
              <TechnicianRequestsBoard bookings={recent} />
            ) : (
              <Card className="border-border bg-card/80">
                <CardContent className="p-6 text-sm text-muted-foreground">
                  No requests yet. When a customer books one of your services,
                  it will appear here with accept, reject, and completion
                  actions.
                </CardContent>
              </Card>
            )
          ) : (
            <Card className="border-border bg-card/80">
              <CardContent className="p-6 text-sm text-muted-foreground">
                Live request data is temporarily unavailable.
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
