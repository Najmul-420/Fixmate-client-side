export interface Service {
  id: string;
  title: string;
  category: string;
  shortDescription: string;
  description: string;
  price: number;
  duration: string;
  status: string;
  available: boolean;
  publishedAt: string;
  image: string;
  serviceMode: string;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  technicianImage: string | null;
  technicianBio: string | null;
  technicianArea: string | null;
  // Canonical aliases returned by the API.
  basePrice: number;
  estimatedDuration: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
  createdAt: string | null;
}

export interface ServicesResponse {
  data: Service[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ServiceQueryParams {
  q?: string;
  search?: string;
  category?: string;
  serviceMode?: string;
  serviceArea?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

import { getBackendOrigin } from "@/lib/backend-url";

const API_URL = getBackendOrigin();

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normalizeService(raw: Record<string, unknown>): Service {
  const approvalStatus = text(
    raw.approvalStatus ?? raw.status,
    "approved",
  ) as Service["approvalStatus"];
  const isAvailable =
    typeof raw.isAvailable === "boolean"
      ? raw.isAvailable
      : typeof raw.available === "boolean"
        ? raw.available
        : true;
  const price = Number(raw.basePrice ?? raw.price) || 0;
  const duration = text(
    raw.estimatedDuration ?? raw.duration,
    "1-2 hours",
  );
  const createdAt =
    text(raw.createdAt) || text(raw.publishedAt) || null;

  return {
    id: text(raw.id ?? raw._id),
    title: text(raw.title, "Untitled Service"),
    category: text(raw.category, "General"),
    shortDescription: text(
      raw.shortDescription,
      text(raw.description).slice(0, 160),
    ),
    description: text(raw.description),
    price,
    duration,
    status: approvalStatus,
    available: isAvailable,
    publishedAt: createdAt ?? "",
    image: text(raw.image),
    serviceMode: text(raw.serviceMode, "Home Visit"),
    serviceArea: text(raw.serviceArea),
    technicianName: text(raw.technicianName),
    technicianEmail: text(raw.technicianEmail),
    technicianImage:
      typeof raw.technicianImage === "string" ? raw.technicianImage : null,
    technicianBio:
      typeof raw.technicianBio === "string" ? raw.technicianBio : null,
    technicianArea:
      typeof raw.technicianArea === "string" ? raw.technicianArea : null,
    basePrice: price,
    estimatedDuration: duration,
    approvalStatus,
    isAvailable,
    createdAt,
  };
}

export async function getServicesResponse(
  params: ServiceQueryParams = {},
): Promise<ServicesResponse> {
  if (!API_URL) {
    throw new Error("FIXMATE_API_URL is not configured");
  }

  const query = new URLSearchParams();
  const search = params.search ?? params.q;
  if (search?.trim()) query.set("search", search.trim());
  if (params.category?.trim()) query.set("category", params.category.trim());
  if (params.serviceMode?.trim())
    query.set("serviceMode", params.serviceMode.trim());
  if (params.serviceArea?.trim())
    query.set("serviceArea", params.serviceArea.trim());
  if (params.sort) query.set("sort", params.sort);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));

  const queryString = query.toString();
  const baseUrl = API_URL.replace(/\/+$/, "");
  const url = `${baseUrl}/api/services${queryString ? `?${queryString}` : ""}`;

  const response = await fetch(url, { cache: "no-store" });

  if (!response.ok) {
    throw new Error("Failed to fetch services");
  }

  const result = (await response.json()) as {
    data?: Record<string, unknown>[];
    pagination?: Partial<ServicesResponse["pagination"]>;
  };

  // The Express API performs the filtering, sorting, and pagination. The
  // client only normalizes field aliases for rendering.
  return {
    data: Array.isArray(result.data)
      ? result.data.map(normalizeService)
      : [],
    pagination: {
      page: Number(result.pagination?.page) || params.page || 1,
      limit: Number(result.pagination?.limit) || params.limit || 12,
      total: Number(result.pagination?.total) || 0,
      totalPages: Math.max(1, Number(result.pagination?.totalPages) || 1),
    },
  };
}

export async function getServices(): Promise<Service[]> {
  const result = await getServicesResponse({ page: 1, limit: 24 });
  return result.data;
}

/**
 * Fetches a single service from the Express API (GET /api/services/:id).
 * Returns null for missing, unapproved, or unavailable services — the
 * backend enforces the approved + available publication contract.
 */
export async function getServiceById(id: string): Promise<Service | null> {
  if (!API_URL) {
    throw new Error("FIXMATE_API_URL is not configured");
  }

  const baseUrl = API_URL.replace(/\/+$/, "");
  const response = await fetch(
    `${baseUrl}/api/services/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  );

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error("Failed to fetch service details");
  }

  const result = (await response.json()) as {
    data?: Record<string, unknown> | null;
  };

  return result.data ? normalizeService(result.data) : null;
}

export async function getFeaturedServices(): Promise<Service[]> {
  const result = await getServicesResponse({
    page: 1,
    limit: 6,
    sort: "newest",
  });

  return result.data;
}
