import Link from "next/link";

import { AdminServiceActions } from "@/components/admin-service-actions";
import { DashboardDataError } from "@/components/dashboard-states";
import { DashboardShell } from "@/components/dashboard-shell";
import { Badge } from "@/components/ui/badge";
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

type AdminService = {
  id: string;
  title?: string;
  category?: string;
  technicianName?: string;
  technicianEmail?: string;
  serviceArea?: string;
  serviceMode?: string;
  approvalStatus?: string;
  status?: string;
  basePrice?: number;
  price?: number;
};

type AdminServicesResponse = {
  data?: AdminService[];
  total?: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

const filters = [
  { key: "all", label: "All services" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

function statusClasses(status: string) {
  if (status === "approved") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }
  if (status === "rejected") {
    return "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300";
  }
  return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
}

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireDashboardUser("admin");
  const raw = await searchParams;
  const requested =
    typeof raw.status === "string" ? raw.status.toLowerCase() : "all";
  const status = ["pending", "approved", "rejected"].includes(requested)
    ? requested
    : "all";

  let services: AdminService[] = [];
  let total = 0;
  let loadFailed = false;

  try {
    const response = await serverApi<AdminServicesResponse>(
      `/api/admin/services${status === "all" ? "" : `?status=${status}`}`,
    );
    services = response.data ?? [];
    total = response.total ?? services.length;
  } catch (error) {
    console.error("Failed to load admin service list.", error);
    loadFailed = true;
  }

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/admin/services"
      title="Service approvals"
      description="Approve or reject technician listings. Only approved and available services appear on the public catalogue."
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => {
            const active = status === filter.key;
            const href =
              filter.key === "all"
                ? "/dashboard/admin/services"
                : `/dashboard/admin/services?status=${filter.key}`;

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

          <span className="ml-auto text-sm text-muted-foreground">
            {total} listing{total === 1 ? "" : "s"}
          </span>
        </div>

        {loadFailed ? <DashboardDataError feature="Service listings" /> : null}

        <div className="overflow-x-auto rounded-2xl border border-border bg-card/80">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {services.length ? (
                services.map((service) => {
                  const approval = service.approvalStatus ?? service.status ?? "pending";
                  const price = Number(service.basePrice ?? service.price) || 0;

                  return (
                    <TableRow key={service.id}>
                      <TableCell className="min-w-48">
                        <p className="font-medium text-foreground">
                          {service.title || "Untitled service"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {service.serviceMode || "Service"} ·{" "}
                          {service.serviceArea || "Area not set"}
                        </p>
                      </TableCell>

                      <TableCell>{service.category || "General"}</TableCell>

                      <TableCell className="min-w-40">
                        <p className="font-medium text-foreground">
                          {service.technicianName || "Unknown"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {service.technicianEmail || "—"}
                        </p>
                      </TableCell>

                      <TableCell>${price}</TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`rounded-full capitalize ${statusClasses(approval)}`}
                        >
                          {approval}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <AdminServiceActions serviceId={service.id} />
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-40 whitespace-normal text-center text-muted-foreground"
                  >
                    {loadFailed
                      ? "Service listings could not be loaded."
                      : "No service listings match this filter."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardShell>
  );
}
