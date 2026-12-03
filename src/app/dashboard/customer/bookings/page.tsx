import Link from "next/link";

import { CustomerBookingsList } from "@/components/customer-bookings-list";
import { DashboardDataError } from "@/components/dashboard-states";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import type { BookingRecord } from "@/lib/bookings";
import { serverApi } from "@/lib/server-api";

export const instant = false;

type BookingsResponse = {
  data?: BookingRecord[];
  total?: number;
};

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

export default async function CustomerBookingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireDashboardUser("customer");
  const raw = await searchParams;
  const requested =
    typeof raw.status === "string" ? raw.status.toLowerCase() : "all";
  const status = filters.some((filter) => filter.key === requested)
    ? requested
    : "all";

  let bookings: BookingRecord[] = [];
  let loadFailed = false;

  try {
    const response = await serverApi<BookingsResponse>(
      `/api/bookings/my${status === "all" ? "" : `?status=${status}`}`,
    );
    bookings = response.data ?? [];
  } catch (error) {
    console.error("Failed to load customer bookings.", error);
    loadFailed = true;
  }

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/customer/bookings"
      title="My bookings"
      description="Track each repair request, cancel while it is still pending, and pay online once the technician completes the work."
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => {
            const active = status === filter.key;
            const href =
              filter.key === "all"
                ? "/dashboard/customer/bookings"
                : `/dashboard/customer/bookings?status=${filter.key}`;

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

        {loadFailed ? (
          <DashboardDataError feature="Booking records" />
        ) : (
          <CustomerBookingsList bookings={bookings} />
        )}
      </div>
    </DashboardShell>
  );
}
