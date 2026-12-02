"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";

import { listServices } from "@/lib/services";
import { Service } from "@/app/api/services";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { usePathname } from "next/navigation";

export default function CustomerDashboard() {
  const pathname = usePathname();
  const router = useRouter();
  const [searchParams, setSearchParams] = useSearchParams();

  // State for filter/sync with URL
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [serviceMode, setServiceMode] = useState(searchParams.get("serviceMode") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [search, setSearch] = useState(searchParams.get("search") || "");

  // Sync URL params when state changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (category) params.set("category", category);
    else params.delete("category");
    if (serviceMode) params.set("serviceMode", serviceMode);
    else params.delete("serviceMode");
    if (sort) params.set("sort", sort);
    else params.delete("sort");
    if (search) params.set("search", search);
    else params.delete("search");
    router.push(`?${params.toString()}`, { scroll: false });
  }, [category, serviceMode, sort, search, searchParams]);

  const [services, setServices] = useState<Service[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const loadServices = async (page = 1) => {
    try {
      const result = await listServices({
        page,
        limit: 10,
        search,
        category: category || undefined,
        serviceMode: serviceMode || undefined,
        sort,
      });
      setServices(result.data);
      setPagination({
        page: result.pagination.page,
        limit: result.pagination.limit,
        total: result.pagination.total,
        totalPages: result.pagination.totalPages,
      });
    } catch (error) {
      toast.error("Failed to load services");
      console.error(error);
    }
  };

  // Initial load
  useEffect(() => {
    loadServices(1);
  }, [search, category, serviceMode, sort]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Card className="p-6">
        <CardHeader>
          <CardTitle>Available Services</CardTitle>
          <CardDescription>Browse and book repair services</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Filter Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <Label className="sr-only">Search</Label>
              <Input
                placeholder="Search by title or category"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSearchParams((prev) => {
                    const p = new URLSearchParams(prev.toString());
                    if (e.target.value) p.set("search", e.target.value);
                    else p.delete("search");
                    return p;
                  });
                  loadServices(1);
                }}
                className="flex-1 py-2 px-3 rounded border border-border placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div>
              <Label className="sr-only">Category</Label>
              <select
                value={category || "All"}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setSearchParams((prev) => {
                    const p = new URLSearchParams(prev.toString());
                    if (e.target.value === "All") p.delete("category");
                    else p.set("category", e.target.value);
                    return p;
                  });
                  loadServices(1);
                }}
                className="py-2 px-3 rounded border border-border focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">All Categories</option>
                {["Smartphone", "Laptop & PC", "AC", "Refrigerator", "TV", "Washing Machine", "Electrical"].map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <Label className="sr-only">Service Mode</Label>
              <select
                value={serviceMode || "All"}
                onChange={(e) => {
                  setServiceMode(e.target.value);
                  setSearchParams((prev) => {
                    const p = new URLSearchParams(prev.toString());
                    if (e.target.value === "All") p.delete("serviceMode");
                    else p.set("serviceMode", e.target.value);
                    return p;
                  });
                  loadServices(1);
                }}
                className="py-2 px-3 rounded border border-border focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">All Modes</option>
                <option value="Home Visit">Home Visit</option>
                <option value="Shop Drop-off">Shop Drop-off</option>
              </select>
            </div>

            <div>
              <Label className="sr-only">Sort</Label>
              <select
                value={sort || "newest"}
                onChange={(e) => {
                  setSort(e.target.value);
                  setSearchParams((prev) => {
                    const p = new URLSearchParams(prev.toString());
                    p.set("sort", e.target.value);
                    return p;
                  });
                  loadServices(1);
                }}
                className="py-2 px-3 rounded border border-border focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {services.map((service) => (
              <Card
                key={service.id}
                className="border-border bg-card/80 shadow-[0_18px_38px_rgba(23,36,59,0.06)] hover:shadow-[0_26px_55px_rgba(23,36,59,0.12)] transition-all duration-300"
              >
                <CardHeader className="p-3">
                  {service.image ? (
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-40 object-cover rounded-t-md"
                    />
                  ) : (
                    <div
                      className="w-full h-40 bg-muted rounded-t-md flex items-center justify-center text-sm text-muted-foreground"
                    >
                      No image
                    </div>
                  )}

                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {service.category}
                    </span>
                    <Badge
                      variant="secondary"
                      className="text-xs px-2 py-0.5"
                    >
                      {service.approvalStatus}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="p-3">
                  <CardTitle className="line-clamp-2">{service.title}</CardTitle>
                  <CardDescription className="mt-1 text-sm line-clamp-3">
                    {service.description}
                  </CardDescription>
                </CardContent>

                <CardContent className="p-3 border-t border-border/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-semibold text-foreground">
                        ${service.basePrice}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {service.estimatedDuration}
                      </span>
                    </div>
                    <span className="text-xs text-blue-600">
                      {service.serviceMode}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {pagination.total > 10 && (
            <div className="mt-6 flex justify-center items-center">
              {pagination.page > 1 && (
                <Button
                  variant="outline"
                  onClick={() => setSearchParams((prev) => {
                    const p = new URLSearchParams(prev.toString());
                    const newPage = Math.max(1, pagination.page - 1);
                    p.set("page", String(newPage));
                    return p;
                  })}
                  disabled={pagination.page <= 1}
                >
                  Prev
                </Button>
              )}

              <span className="mx-2 text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              {pagination.page < pagination.totalPages && (
                <Button
                  variant="outline"
                  onClick={() => setSearchParams((prev) => {
                    const p = new URLSearchParams(prev.toString());
                    const newPage = Math.min(pagination.totalPages, pagination.page + 1);
                    p.set("page", String(newPage));
                    return p;
                  })}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Next
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}