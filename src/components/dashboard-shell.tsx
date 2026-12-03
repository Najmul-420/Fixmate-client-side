"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  Users,
  Wrench,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { authClient, type AuthSessionUser } from "@/lib/auth-client";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };

function navForRole(role: string | undefined): NavItem[] {
  if (role === "admin") {
    return [
      { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/admin/users", label: "Users", icon: Users },
      { href: "/dashboard/admin/services", label: "Services", icon: Wrench },
      {
        href: "/dashboard/admin/bookings",
        label: "Bookings",
        icon: LayoutDashboard,
      },
      {
        href: "/dashboard/admin/transactions",
        label: "Transactions",
        icon: CreditCard,
      },
      { href: "/dashboard/profile", label: "Profile", icon: UserRound },
    ];
  }

  if (role === "technician") {
    return [
      {
        href: "/dashboard/technician",
        label: "Overview",
        icon: LayoutDashboard,
      },
      {
        href: "/dashboard/technician/requests",
        label: "Service Requests",
        icon: Wrench,
      },
      {
        href: "/dashboard/technician/my-services",
        label: "My Services",
        icon: Wrench,
      },
      {
        href: "/dashboard/technician/add-service",
        label: "Add Service",
        icon: Wrench,
      },
      { href: "/dashboard/profile", label: "Profile", icon: UserRound },
    ];
  }

  return [
    {
      href: "/dashboard/customer",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      href: "/dashboard/customer/bookings",
      label: "My Bookings",
      icon: Wrench,
    },
    {
      href: "/dashboard/customer/payments",
      label: "Payments",
      icon: CreditCard,
    },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ];
}

export function DashboardShell({
  children,
  title,
  user,
  activeHref,
  description,
}: {
  children: React.ReactNode;
  title: string;
  user?: unknown;
  activeHref?: string;
  description?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const { data: session } = authClient.useSession();
  const sessionUser = session?.user as AuthSessionUser | undefined;

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleSignOut = async () => {
    setSignOutError("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
      router.replace("/");
      router.refresh();
    } catch {
      setSignOutError("Sign out failed. Please try again.");
    }
  };

  const active = activeHref ?? pathname;
  const navItems = navForRole(sessionUser?.role);

  const navList = (
    <nav className="flex flex-col gap-1" aria-label="Dashboard navigation">
      {navItems.map(({ href, label, icon: Icon }) => {
        const isActive =
          active === href ||
          (href !== "/dashboard/admin" &&
            href !== "/dashboard/customer" &&
            href !== "/dashboard/technician" &&
            pathname.startsWith(`${href}/`));

        return (
          <Link
            key={href}
            href={href}
            onClick={() => setMobileOpen(false)}
            className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
              isActive
                ? "bg-blue-500/10 text-blue-700 dark:text-blue-200"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open sidebar"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden"
            >
              <Menu className="size-5" />
            </Button>

            <Link
              href="/"
              aria-label="FixMate home"
              className="flex min-w-0 items-center gap-3"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] text-white shadow-lg shadow-blue-500/25">
                <Wrench className="size-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-muted-foreground">
                  FixMate
                </p>
                <p className="hidden truncate text-sm font-semibold text-foreground sm:block">
                  Premium repair care
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {sessionUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Open profile menu"
                  className="flex min-h-10 items-center gap-2 rounded-full border border-border bg-background/70 py-1 pl-1 pr-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ProfileAvatar user={sessionUser} name={sessionUser.name ?? ""} />
                  <span className="hidden max-w-28 truncate text-sm font-medium text-foreground sm:block">
                    {sessionUser.name ?? sessionUser.email}
                  </span>
                  <RoleBadge role={sessionUser.role} />
                  <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  sideOffset={8}
                  className="w-72 rounded-2xl border border-border bg-popover p-2 shadow-[0_20px_55px_rgba(23,36,59,0.16)]"
                >
                  <div className="flex items-center gap-3 px-2 py-2">
                    <ProfileAvatar
                      user={sessionUser}
                      name={sessionUser.name ?? ""}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {sessionUser.name ?? sessionUser.email}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {sessionUser.email}
                      </p>
                    </div>
                  </div>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    render={<Link href="/dashboard/profile" />}
                    className="min-h-10 cursor-pointer rounded-xl px-2.5"
                  >
                    <UserRound className="size-4 text-muted-foreground" />
                    Update profile
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="min-h-10 cursor-pointer rounded-xl px-2.5"
                  >
                    <LogOut className="size-4" />
                    Sign out
                  </DropdownMenuItem>
                  {signOutError ? (
                    <p className="px-2 py-1 text-xs text-red-600">{signOutError}</p>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/sign-in">
                <Button variant="outline" className="rounded-full">
                  Sign in
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1600px]">
        <aside className="hidden w-64 shrink-0 border-r border-border/60 lg:block">
          <div className="sticky top-16 space-y-6 p-4">
            <div className="rounded-2xl border border-border bg-card/70 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Dashboard
              </p>
              <p className="mt-2 text-lg font-semibold text-foreground">
                {sessionUser?.role
                  ? sessionUser.role[0].toUpperCase() + sessionUser.role.slice(1)
                  : "Workspace"}
              </p>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {sessionUser?.email ?? "Sign in to continue"}
              </p>
            </div>

            {navList}
          </div>
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close sidebar"
              className="absolute inset-0 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto border-r border-border bg-background p-4 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-foreground">Menu</p>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close sidebar"
                  onClick={() => setMobileOpen(false)}
                >
                  <X className="size-5" />
                </Button>
              </div>
              {navList}
            </div>
          </div>
        ) : null}

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role?: string }) {
  const known = role === "admin" || role === "technician" || role === "customer";
  const label = known ? role[0].toUpperCase() + role.slice(1) : "Role unavailable";

  const colorClass =
    role === "technician"
      ? "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"
      : role === "admin"
        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
        : "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-200";

  return (
    <Badge
      variant="outline"
      className={`hidden rounded-full px-2 py-0.5 text-[10px] sm:inline-flex ${colorClass}`}
    >
      {label}
    </Badge>
  );
}

function ProfileAvatar({
  user,
  name,
  size = "default",
}: {
  user: { image?: string | null; role?: string };
  name: string;
  size?: "default" | "sm" | "lg";
}) {
  const dimension = size === "lg" ? "size-12" : size === "sm" ? "size-8" : "size-9";

  return (
    <div className="relative">
      {user.image ? (
        <img
          src={user.image}
          alt={name || "Profile"}
          className={`${dimension} rounded-full border border-border object-cover`}
        />
      ) : (
        <span
          className={`${dimension} flex items-center justify-center rounded-full bg-muted text-sm font-medium ${
            user.role === "technician"
              ? "text-amber-600"
              : user.role === "admin"
                ? "text-emerald-600"
                : "text-blue-600"
          }`}
        >
          {(name || "U")
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join("")}
        </span>
      )}
    </div>
  );
}
