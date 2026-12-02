import { NextResponse } from "next/server";
import { fetchApi } from "@/lib/fetch-with-jwt";

export interface Service {
  id: string;
  title: string;
  category: string;
  description: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: "Home Visit" | "Shop Drop-off";
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
  image: string;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || undefined;
    const category = searchParams.get("category") || undefined;
    const serviceMode = searchParams.get("serviceMode") || undefined;
    const sort = searchParams.get("sort") || "newest";

    const response = await fetchApi(`/api/services?page=${page}&limit=${limit}&search=${search}&category=${category}&serviceMode=${serviceMode}&sort=${sort}`, {
      method: "GET",
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("Failed to fetch services:", error);
    return NextResponse.json(
      { error: "Failed to load services" },
      { status: 500 }
    );
  }
}