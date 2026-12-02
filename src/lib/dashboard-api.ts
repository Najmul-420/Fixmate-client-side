export type AdminPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type AdminListResult<T> = {
  data: T[];
  pagination: AdminPagination;
};

type ListParams = {
  page?: number;
  limit?: number;
};

async function adminGet(path: string): Promise<unknown> {
  const response = await fetch(path, {
    method: "GET",
    cache: "no-store",
    credentials: "include",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (payload && typeof payload === "object" && "error" in payload
        ? (payload as { error?: unknown }).error
        : null) || `Request failed with status ${response.status}`;
    throw new Error(typeof message === "string" ? message : "Request failed");
  }

  return payload;
}

function buildPagination(total: number, page: number, limit: number): AdminPagination {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / Math.max(1, limit))),
  };
}

export async function listAdminUsers(
  params: ListParams = {},
): Promise<AdminListResult<any>> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const payload = (await adminGet("/api/admin/users")) as {
    data?: any[];
    total?: number;
  } | null;

  const rows = Array.isArray(payload?.data) ? payload!.data : [];
  const total = typeof payload?.total === "number" ? payload.total : rows.length;

  return { data: rows, pagination: buildPagination(total, page, limit) };
}

export async function listAdminBookings(
  params: ListParams = {},
): Promise<AdminListResult<any>> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const payload = (await adminGet("/api/admin/bookings")) as {
    data?: any[];
    total?: number;
  } | null;

  const rows = Array.isArray(payload?.data) ? payload!.data : [];
  const total = typeof payload?.total === "number" ? payload.total : rows.length;

  return { data: rows, pagination: buildPagination(total, page, limit) };
}

export async function listAdminPayments(
  params: ListParams = {},
): Promise<AdminListResult<any>> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const payload = (await adminGet("/api/admin/payments")) as {
    data?: { transactions?: any[]; total?: number };
    total?: number;
  } | null;

  const rows = Array.isArray(payload?.data?.transactions)
    ? payload!.data!.transactions!
    : [];
  const total =
    typeof payload?.data?.total === "number"
      ? payload.data.total
      : typeof payload?.total === "number"
        ? payload.total
        : rows.length;

  return { data: rows, pagination: buildPagination(total, page, limit) };
}
