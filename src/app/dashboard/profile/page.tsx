import { DashboardShell } from "@/components/dashboard-shell";
import { ProfileForm } from "@/components/profile-form";
import { requireDashboardUser } from "@/lib/dashboard-auth";

export const instant = false;

export default async function DashboardProfilePage() {
  const user = await requireDashboardUser();

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/profile"
      title="My profile"
      description="Keep your contact details and photo up to date so customers and technicians can reach you."
    >
      <div className="mx-auto w-full max-w-3xl">
        <ProfileForm />
      </div>
    </DashboardShell>
  );
}
