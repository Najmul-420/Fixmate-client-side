import { fetchWithJwt } from "@/lib/fetch-with-jwt";
import type { Service } from "@/app/api/services";

export type ServiceCategory =
  | "Smartphone"
  | "Laptop & PC"
  | "AC"
  | "Refrigerator"
  | "TV"
  | "Washing Machine"
  | "Electrical";

export type ServiceStatus = "approved" | "pending" | "rejected";

export type RepairService = {
  id: string;
  title: string;
  category: ServiceCategory;
  shortDescription: string;
  description: string;
  price: number;
  duration: string;
  status: ServiceStatus;
  available: boolean;
  publishedAt: string;
  image: string;
  serviceMode?: string;
  serviceArea?: string;
  technicianName?: string;
  technicianEmail?: string;
};

export const serviceCategories: ServiceCategory[] = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
];

export const serviceModes = ["Home Visit", "Shop Drop-off"] as const;

// Client-side calls go through the Next.js API proxy, which forwards cookies
// and the Authorization header to the Express backend.
const API_BASE = process.env.NEXT_PUBLIC_BASE_URL || "";

export interface ServicesListResult {
  data: Service[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

async function readJson(response: Response): Promise<any> {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      payload?.error ||
        payload?.message ||
        `Request failed with status ${response.status}`,
    );
  }

  return payload;
}

export async function listServices(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  serviceMode?: string;
  serviceArea?: string;
  sort?: string;
}): Promise<ServicesListResult> {
  const query = new URLSearchParams();

  if (params.page) query.append("page", String(params.page));
  if (params.limit) query.append("limit", String(params.limit));
  if (params.search) query.append("search", params.search);
  if (params.category) query.append("category", params.category);
  if (params.serviceMode) query.append("serviceMode", params.serviceMode);
  if (params.serviceArea) query.append("serviceArea", params.serviceArea);
  if (params.sort) query.append("sort", params.sort);

  const response = await fetch(`${API_BASE}/api/services?${query.toString()}`, {
    credentials: "include",
    cache: "no-store",
  });

  const payload = await readJson(response);

  return {
    data: Array.isArray(payload?.data) ? payload.data : [],
    pagination: {
      page: Number(payload?.pagination?.page) || 1,
      limit: Number(payload?.pagination?.limit) || params.limit || 12,
      total: Number(payload?.pagination?.total) || 0,
      totalPages: Math.max(1, Number(payload?.pagination?.totalPages) || 1),
    },
  };
}

// Services owned by the signed-in technician (includes pending/rejected).
export async function listTechnicianServices(): Promise<Service[]> {
  const response = await fetchWithJwt(`${API_BASE}/api/technician/services`, {
    cache: "no-store",
  });

  const payload = await readJson(response);
  return Array.isArray(payload?.data) ? payload.data : [];
}

// Get a single service by ID
export async function getServiceById(id: string): Promise<Service> {
  const response = await fetch(
    `${API_BASE}/api/services/${encodeURIComponent(id)}`,
    {
      credentials: "include",
      cache: "no-store",
    },
  );

  const payload = await readJson(response);
  return payload?.data;
}

// Create a new service (technician only)
export async function createService(service: {
  title: string;
  category: string;
  description: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: "Home Visit" | "Shop Drop-off";
  serviceArea: string;
  image: string;
  shortDescription?: string;
}) {
  const response = await fetchWithJwt(`${API_BASE}/api/technician/services`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(service),
  });

  return readJson(response);
}

// Update a service (technician only). The backend resets approval to pending.
export async function updateService(
  id: string,
  updates: {
    title?: string;
    category?: string;
    description?: string;
    basePrice?: number;
    estimatedDuration?: string;
    serviceMode?: "Home Visit" | "Shop Drop-off";
    serviceArea?: string;
    image?: string;
  },
) {
  const response = await fetchWithJwt(
    `${API_BASE}/api/services/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    },
  );

  return readJson(response);
}

// Delete a service (technician only)
export async function deleteService(id: string) {
  const response = await fetchWithJwt(
    `${API_BASE}/api/technician/services/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    },
  );

  return readJson(response);
}

// Toggle whether a technician's listing is available for booking.
export async function setServiceAvailability(id: string, isAvailable: boolean) {
  const response = await fetchWithJwt(
    `${API_BASE}/api/technician/services/${encodeURIComponent(id)}/availability`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isAvailable }),
    },
  );

  return readJson(response);
}
