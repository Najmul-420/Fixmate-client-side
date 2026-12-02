import { Service } from "@/app/api/services";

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

export async function listServices(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  serviceMode?: string;
  sort?: string;
}): Promise<ServicesListResult> {
  const query = new URLSearchParams();

  if (params.page) query.append("page", String(params.page));
  if (params.limit) query.append("limit", String(params.limit));
  if (params.search) query.append("search", params.search);
  if (params.category) query.append("category", params.category);
  if (params.serviceMode) query.append("serviceMode", params.serviceMode);
  if (params.sort) query.append("sort", params.sort);

  const response = await fetch(`${API_BASE}/api/services?${query.toString()}`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch services");
  }

  return response.json();
}

// Get a single service by ID
export async function getServiceById(id: string): Promise<Service> {
  const response = await fetch(`${API_BASE}/api/services/${id}`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch service");
  }

  return response.json();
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
}) {
  const response = await fetch(`${API_BASE}/api/technician/services`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(service),
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create service");
  }

  return response.json();
}

// Update a service (technician only)
export async function updateService(id: string, updates: {
  title?: string;
  category?: string;
  description?: string;
  basePrice?: number;
  estimatedDuration?: string;
  serviceMode?: "Home Visit" | "Shop Drop-off";
  serviceArea?: string;
  image?: string;
}) {
  const response = await fetch(`${API_BASE}/api/services/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updates),
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update service");
  }

  return response.json();
}

// Delete a service (technician only)
export async function deleteService(id: string) {
  const response = await fetch(`${API_BASE}/api/technician/services/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to delete service");
  }

  return response.json();
}