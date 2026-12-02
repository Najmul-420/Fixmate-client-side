"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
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
import { useRouter } from "next/navigation";
import { authClient, type AuthSessionUser } from "@/lib/auth-client";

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
  const searchParams = useSearchParams();
  const router = useRouter();
  const isActiveHref = (href: string) => (activeHref ?? pathname) === href;

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [signOutError, setSignOutError] = useState("");

  const { data: session, isPending, refetch } = authClient.useSession();

  useEffect(() => {
    // Ensure session is fresh on mount
    if (isPending) return;
    refetch();
  }, [isPending, refetch]);

  const sessionUser = session?.user as AuthSessionUser | undefined;

  const handleSignOut = async () => {
    setSignOutError("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
      router.replace("/");
      router.refresh();
    } catch (error) {
      setSignOutError(
        "Sign out failed. Please try again."
      );
    }
  };

  const handleSidebarToggle = () => setIsSidebarOpen((prev) => !prev);

  // Close sidebar on mobile nav link click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.closest("a") ||
        target.closest("button") ||
        target.hasAttribute("href")
      ) {
        setIsSidebarOpen(false);
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 mx-auto max-w-7xl px-4 pt-3 sm:px-6 lg:px-8 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open sidebar"
            onClick={handleSidebarToggle}
            className="lg:hidden p-2"
          >
            {isSidebarOpen ? <X className="size-5" /> : <Menu className="size-5" />}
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

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {sessionUser ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label={`Open profile menu`}
                    className="hidden min-h-11 items-center gap-2 rounded-full border border-border bg-background/70 py-1 pl-1 pr-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:flex"
                  >
                    <ProfileAvatar
                      user={sessionUser}
                      name={sessionUser.name ?? ""}
                    />

                    <span className="max-w-28 truncate text-sm font-medium text-foreground">
                      {sessionUser.name ?? sessionUser.email}
                    </span>

                    <RoleBadge role={sessionUser?.role} />

                    <ChevronDown
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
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

      {sessionUser?.email ? (
        <div>
          <p className="truncate text-sm font-semibold text-foreground">
            {sessionUser.email}
          </p>

          {sessionUser.role === "technician" && (
            <p className="text-xs text-muted-foreground">
              Technician account
            </p>
          )}
        </div>
      ) : null}

      </div>

      <div className="px-2 pb-2">
        <RoleBadge role={sessionUser?.role} />
      </div>

      <DropdownMenuSeparator />

      {/* Dashboard link based on role */}
      {sessionUser.role === "admin" ? (
        <DropdownMenuItem
          render={<Link href="/dashboard/admin" />}
          className="min-h-10 cursor-pointer rounded-xl px-2.5"
        >
          <LayoutDashboard className="size-4 text-muted-foreground" />
          Admin Dashboard
        </DropdownMenuItem>
      ) : sessionUser.role === "technician" ? (
        <DropdownMenuItem
          render={<Link href="/dashboard/technician" />}
          className="min-h-10 cursor-pointer rounded-xl px-2.5"
        >
          <LayoutDashboard className="size-4 text-muted-foreground" />
          Technician Dashboard
        </DropdownMenuItem>
      ) : (
        <DropdownMenuItem
          render={<Link href="/dashboard/customer" />}
          className="min-h-10 cursor-pointer rounded-xl px-2.5"
        >
          <LayoutDashboard className="size-4 text-muted-foreground" />
          Customer Dashboard
        </DropdownMenuItem>
      )}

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
      </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="hidden lg:block"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Button variant="outline" className="rounded-full">
                    Sign in
                  </Button>
                </Link>

                <Link
                  href="/sign-up"
                  className="hidden lg:block"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Button
                    className="rounded-full bg-[linear-gradient(135deg,#17243B_0%,#3478F6_100%)] text-white shadow-lg shadow-blue-500/20"
                  >
                    Sign up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Sidebar */}
      {sessionUser && (
        <nav
          id="mobile-sidebar"
          aria-label="Sidebar"
          className="fixed inset-0 z-40 bg-background/95 border-r border-border/50 transition-transform transform -translate-x-full lg:translate-x-0 duration-300 ease-out max-w-sm"
        >
          <div className="h-full flex flex-col p-6">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close sidebar"
              onClick={handleSidebarToggle}
              className="mt-2 mb-4 p-1"
            >
              {isSidebarOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>

            <div className="mb-6">
              <ProfileAvatar
                user={sessionUser}
                name={sessionUser.name ?? ""}
                size="lg"
              />

              <p className="mt-2 text-sm font-semibold text-foreground">
                {sessionUser.name ?? sessionUser.email}
              </p>

              <p className="text-xs text-muted-foreground">
                {sessionUser.role}
              </p>
            </div>

            <nav className="flex flex-col gap-2">
              <Link
                href="/"
                onClick={() => setIsSidebarOpen(false)}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors hover:bg-muted hover:text-foreground ${isActiveHref("/") ? "bg-muted text-foreground" : "text-muted-foreground"}`}
              >
                <LayoutDashboard className="size-4" /> Home
              </Link>

              {sessionUser.role === "admin" ? (
                <Link
                  href="/dashboard/admin"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors hover:bg-muted hover:text-foreground ${isActiveHref("/dashboard/admin") ? "bg-muted text-foreground" : "text-muted-foreground"}`}
                >
                  <LayoutDashboard className="size-4" /> Admin
                </Link>
              ) : sessionUser.role === "technician" ? (
                <Link
                  href="/dashboard/technician"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors hover:bg-muted hover:text-foreground ${isActiveHref("/dashboard/technician") ? "bg-muted text-foreground" : "text-muted-foreground"}`}
                >
                  <LayoutDashboard className="size-4" /> Technician
                </Link>
              ) : (
                <Link
                  href="/dashboard/customer"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors hover:bg-muted hover:text-foreground ${isActiveHref("/dashboard/customer") ? "bg-muted text-foreground" : "text-muted-foreground"}`}
                >
                  <LayoutDashboard className="size-4" /> Dashboard
                </Link>
              )}

              <Link
                href="/dashboard/profile"
                onClick={() => setIsSidebarOpen(false)}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors hover:bg-muted hover:text-foreground ${isActiveHref("/dashboard/profile") ? "bg-muted text-foreground" : "text-muted-foreground"}`}
              >
                <UserRound className="size-4" /> Profile
              </Link>

              <Button
                type="button"
                onClick={handleSignOut}
                variant="ghost"
                className="min-h-11 w-full justify-start gap-3 rounded-xl px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="size-4" />
                Sign out
              </Button>
            </nav>
          </div>
        </nav>
      )}

      {/* Content Area */}
      <main className="flex-1 mx-auto w-full px-4 pb-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

// RoleBadge component moved from site-header.tsx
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
      className={`rounded-full px-2 py-0.5 text-[10px] ${colorClass}`}
    >
      {label}
    </Badge>
  );
}

// ProfileAvatar component moved from site-header.tsx
function ProfileAvatar({
  user,
  name,
  size = "default",
}: {
  user: any;
  name: string;
  size?: "default" | "sm" | "lg";
}) {
  return (
    <div className="relative">
      {user.image ? (
        <img
          src={user.image}
          alt={name || "Profile"}
          className={`size-${size === "lg" ? "16" : size === "sm" ? "12" : "10"} rounded-full border border-border object-cover`}
        />
      ) : null}

      <span
        className={`flex size-${size === "lg" ? "16" : size === "sm" ? "12" : "10"} items-center justify-center rounded-full bg-muted text-sm font-medium ${user.role === "technician" ? "text-amber-400" : user.role === "admin" ? "text-emerald-400" : "text-blue-400"}`}
      >
        {(name || "U")
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0].toUpperCase())
          .join("")}
      </span>
    </div>
  );
}