import Link from "next/link";

import { BookingsTable } from "@/components/bookings-table";
import { DashboardDataError } from "@/components/dashboard-states";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import type { BookingRecord } from "@/lib/bookings";
import { serverApi } from "@/lib/server-api";

export const instant = false;

type SearchParams = Record<string, string | string[] | undefined>;

const filters = [
  { key: "all", label: "All" },
  { key: "requested", label: "Requested" },
  { key: "accepted", label: "Accepted" },
  { key: "in-progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
  { key: "rejected", label: "Rejected" },
  { key: "cancelled", label: "Cancelled" },
];

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireDashboardUser("admin");
  const raw = await searchParams;
  const requested =
    typeof raw.status === "string" ? raw.status.toLowerCase() : "all";
  const status = filters.some((filter) => filter.key === requested)
    ? requested
    : "all";

  let bookings: BookingRecord[] = [];
  let loadError = false;

  try {
    const response = await serverApi<{ data: BookingRecord[] }>(
      `/api/bookings${status === "all" ? "" : `?status=${status}`}`,
    );
    bookings = response.data ?? [];
  } catch {
    loadError = true;
  }

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/admin/bookings"
      title="Booking management"
      description="Read-only overview of every repair request. Only the assigned technician or the owning customer can change a status."
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => {
            const active = status === filter.key;
            const href =
              filter.key === "all"
                ? "/dashboard/admin/bookings"
                : `/dashboard/admin/bookings?status=${filter.key}`;

            return (
              <Link
                key={filter.key}
                href={href}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-border bg-card/80 text-muted-foreground hover:border-blue-500/40 hover:text-foreground"
                }`}
              >
                {filter.label}
              </Link>
            );
          })}
        </div>

        {loadError ? (
          <DashboardDataError feature="Booking records" />
        ) : (
          <BookingsTable bookings={bookings} />
        )}
      </div>
    </DashboardShell>
  );
}
