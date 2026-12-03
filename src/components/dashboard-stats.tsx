import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMoney } from "@/lib/bookings";

const toneClasses = {
  blue: "bg-blue-500/10 text-blue-600 dark:text-blue-300",
  indigo: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  rose: "bg-rose-500/10 text-rose-600 dark:text-rose-300",
} as const;

export type StatTone = keyof typeof toneClasses;

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: StatTone;
}) {
  return (
    <Card className="border-border bg-card/80 shadow-[0_18px_40px_rgba(23,36,59,0.05)]">
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {hint ? (
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          ) : null}
        </div>
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${toneClasses[tone]}`}
        >
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}

export type ChartDatum = {
  label: string;
  value: number;
  barClassName?: string;
};

export function BarChart({
  title,
  description,
  data,
  emptyMessage = "No data recorded yet.",
  valueFormatter,
}: {
  title: string;
  description?: string;
  data: ChartDatum[];
  emptyMessage?: string;
  valueFormatter?: (value: number) => string;
}) {
  const max = Math.max(1, ...data.map((item) => item.value));
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className="border-border bg-card/80 shadow-[0_18px_40px_rgba(23,36,59,0.05)]">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-3 pt-2">
        {total === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </p>
        ) : (
          data.map((item) => (
            <div key={item.label} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-foreground">{item.label}</span>
                <span className="tabular-nums text-muted-foreground">
                  {valueFormatter ? valueFormatter(item.value) : item.value}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${
                    item.barClassName ?? "bg-blue-500"
                  }`}
                  style={{
                    width: `${Math.max(
                      item.value === 0 ? 0 : 6,
                      (item.value / max) * 100,
                    )}%`,
                  }}
                />
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function ProfileCard({
  name,
  email,
  role,
  image,
  phone,
  area,
  children,
}: {
  name: string;
  email: string;
  role: string;
  image?: string | null;
  phone?: string;
  area?: string;
  children?: React.ReactNode;
}) {
  const initials =
    (name || "U")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U";

  return (
    <Card className="border-border bg-card/80 shadow-[0_18px_40px_rgba(23,36,59,0.05)]">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <UserRound className="size-4 text-blue-600" />
          Profile
        </CardTitle>
        <CardDescription>Your FixMate account details.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          {image ? (
            <img
              src={image}
              alt={name || "Profile"}
              className="size-14 rounded-full border border-border object-cover"
            />
          ) : (
            <span className="flex size-14 items-center justify-center rounded-full bg-muted text-lg font-semibold text-muted-foreground">
              {initials}
            </span>
          )}

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {name || "Unnamed account"}
            </p>
            <p className="truncate text-sm text-muted-foreground">{email}</p>
            <Badge
              variant="outline"
              className="mt-1 rounded-full capitalize text-[10px]"
            >
              {role}
            </Badge>
          </div>
        </div>

        <dl className="grid gap-2 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Phone</dt>
            <dd className="truncate font-medium text-foreground">
              {phone || "Not set"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Area</dt>
            <dd className="truncate font-medium text-foreground">
              {area || "Not set"}
            </dd>
          </div>
        </dl>

        {children}

        <Link href="/dashboard/profile" className="block">
          <Button variant="outline" className="w-full rounded-full">
            Update profile
            <ArrowRight className="size-4" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export function RevenueCard({ amount, currency = "USD" }: { amount: number; currency?: string }) {
  return (
    <Card className="border-emerald-500/20 bg-[linear-gradient(135deg,rgba(16,185,129,0.08),rgba(52,120,246,0.06))]">
      <CardHeader>
        <CardDescription>Total revenue</CardDescription>
        <CardTitle className="text-3xl">
          {currency === "USD" ? formatMoney(amount) : `${currency} ${amount}`}
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Calculated from successful payments only.
      </CardContent>
    </Card>
  );
}
