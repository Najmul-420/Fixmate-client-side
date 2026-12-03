"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { fetchWithJwt } from "@/lib/fetch-with-jwt";

type Props = {
  accountId: string;
  currentRole: string;
  isSelf?: boolean;
};

export function AdminAccountRoleActions({
  accountId,
  currentRole,
  isSelf = false,
}: Props) {
  const router = useRouter();
  const [role, setRole] = useState(currentRole);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSave() {
    if (isSelf || role === currentRole) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetchWithJwt(
        `/api/admin/users/${encodeURIComponent(accountId)}/role`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role }),
        },
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.message || result?.error || "Role update failed.",
        );
      }

      setMessage("Role updated. The user must sign in again.");
      router.refresh();
    } catch (updateError) {
      setError(
        updateError instanceof Error ? updateError.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (isSelf) {
    return (
      <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
        Your account
        <span className="rounded-full border border-border bg-muted px-2 py-0.5">
          Protected
        </span>
      </span>
    );
  }

  const selectId = `role-${accountId}`;

  return (
    <div className="flex min-w-52 flex-wrap items-center gap-2">
      <label htmlFor={selectId} className="sr-only">
        Account role
      </label>
      <select
        id={selectId}
        value={role}
        onChange={(event) => {
          setRole(event.target.value);
          setMessage("");
          setError("");
        }}
        disabled={loading}
        className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
      >
        <option value="customer">Customer</option>
        <option value="technician">Technician</option>
        <option value="admin">Admin</option>
      </select>

      <button
        type="button"
        onClick={handleSave}
        disabled={loading || role === currentRole}
        className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Saving..." : "Save"}
      </button>

      {message ? (
        <p className="w-full text-xs text-emerald-600 dark:text-emerald-400">
          {message}
        </p>
      ) : null}

      {error ? (
        <p className="w-full text-xs text-red-600 dark:text-red-400">{error}</p>
      ) : null}
    </div>
  );
}
