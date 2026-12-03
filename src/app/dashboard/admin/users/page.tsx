import Link from "next/link";

import { AdminAccountRoleActions } from "@/components/admin-account-role-actions";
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

type AdminUser = {
  id: string;
  name?: string;
  email?: string;
  image?: string | null;
  role?: string;
  phone?: string;
  area?: string;
  createdAt?: string | null;
};

type AdminUsersResponse = {
  data?: AdminUser[];
  total?: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

const filters = [
  { key: "all", label: "All users" },
  { key: "customer", label: "Customers" },
  { key: "technician", label: "Technicians" },
  { key: "admin", label: "Admins" },
];

function roleClasses(role: string) {
  if (role === "admin") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }
  if (role === "technician") {
    return "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300";
  }
  return "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300";
}

function initials(name: string, email: string) {
  const source = name || email || "U";
  return (
    source
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireDashboardUser("admin");
  const raw = await searchParams;
  const requested =
    typeof raw.role === "string" ? raw.role.toLowerCase() : "all";
  const roleFilter = ["customer", "technician", "admin"].includes(requested)
    ? requested
    : "all";

  let accounts: AdminUser[] = [];
  let loadFailed = false;

  try {
    const response = await serverApi<AdminUsersResponse>("/api/admin/users");
    accounts = response.data ?? [];
  } catch (error) {
    console.error("Failed to load admin account list.", error);
    loadFailed = true;
  }

  const visible =
    roleFilter === "all"
      ? accounts
      : accounts.filter((account) => (account.role ?? "customer") === roleFilter);

  const counts = {
    all: accounts.length,
    customer: accounts.filter((account) => (account.role ?? "customer") === "customer")
      .length,
    technician: accounts.filter((account) => account.role === "technician").length,
    admin: accounts.filter((account) => account.role === "admin").length,
  };

  return (
    <DashboardShell
      user={user}
      activeHref="/dashboard/admin/users"
      title="User accounts"
      description="Manage customer, technician, and admin roles. You cannot change your own role."
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => {
            const active = roleFilter === filter.key;
            const href =
              filter.key === "all"
                ? "/dashboard/admin/users"
                : `/dashboard/admin/users?role=${filter.key}`;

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
                <span
                  className={
                    active
                      ? "ml-1.5 text-blue-100"
                      : "ml-1.5 text-muted-foreground/70"
                  }
                >
                  {counts[filter.key as keyof typeof counts]}
                </span>
              </Link>
            );
          })}
        </div>

        {loadFailed ? <DashboardDataError feature="User accounts" /> : null}

        <div className="overflow-x-auto rounded-2xl border border-border bg-card/80">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Manage role</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {visible.length ? (
                visible.map((account) => {
                  const accountRole = account.role ?? "customer";

                  return (
                    <TableRow key={account.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {account.image ? (
                            <img
                              src={account.image}
                              alt={account.name || account.email || "User"}
                              className="size-9 rounded-full border border-border object-cover"
                            />
                          ) : (
                            <span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                              {initials(account.name ?? "", account.email ?? "")}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">
                              {account.name || "Unnamed user"}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {account.email || "—"}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="min-w-40">
                        <p className="text-sm text-foreground">
                          {account.phone || "No phone"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {account.area || "No area"}
                        </p>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`rounded-full capitalize ${roleClasses(accountRole)}`}
                        >
                          {accountRole}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        {account.createdAt
                          ? new Date(account.createdAt).toLocaleDateString()
                          : "—"}
                      </TableCell>

                      <TableCell>
                        <AdminAccountRoleActions
                          accountId={account.id}
                          currentRole={accountRole}
                          isSelf={account.id === user.id}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-40 whitespace-normal text-center text-muted-foreground"
                  >
                    {loadFailed
                      ? "User accounts could not be loaded."
                      : "No accounts match this filter."}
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
