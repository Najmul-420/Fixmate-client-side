import { DashboardDataError } from "@/components/dashboard-states";
import { DashboardShell } from "@/components/dashboard-shell";
import { TechnicianServicesManager } from "@/components/technician-services-manager";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import { serverApi } from "@/lib/server-api";

export const instant = false;

type ServiceResponse = {
  data?: Record<string, unknown>[];
  total?: number;
};

export default async function TechnicianMyServicesPage() {
  const user = await requireDashboardUser("technician");

  let services: Record<string, unknown>[] = [];
  let loadFailed = false;

  try {
    const response = await serverApi<ServiceResponse>("/api/technician/services");
    services = response.data ?? [];
  } catch (error) {
    console.error("Failed to load technician services.", error);
    loadFailed = true;
  }

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/technician/my-services"
      title="My services"
      description="Create, edit, delete, and pause the repair services you offer. Editing any listing resets its approval to pending."
    >
      {loadFailed ? (
        <DashboardDataError feature="Your service listings" />
      ) : (
        <TechnicianServicesManager initialServices={services} />
      )}
    </DashboardShell>
  );
}
