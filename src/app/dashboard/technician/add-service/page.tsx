import { DashboardShell } from "@/components/dashboard-shell";
import { TechnicianAddServiceForm } from "@/components/technician-add-service-form";
import { requireDashboardUser } from "@/lib/dashboard-auth";

export const instant = false;

export default async function TechnicianAddServicePage() {
  const user = await requireDashboardUser("technician");

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/technician/add-service"
      title="Add service"
      description="Submit a new repair listing. An administrator must approve it before customers can book it."
    >
      <TechnicianAddServiceForm />
    </DashboardShell>
  );
}
