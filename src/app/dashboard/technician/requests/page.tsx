"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function TechnicianRequestsPage() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [bookings, setBookings] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || "all"
  );

  useEffect(() => {
    loadBookings();
  }, [statusFilter]);

  const loadBookings = async () => {
    try {
      const response = await fetch(
        `/api/bookings/technician?status=${statusFilter}`,
        {
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load bookings");
      }

      const result = await response.json();
      setBookings(result.data);
      setPagination({
        page: 1,
        limit: 10,
        total: result.total,
        totalPages: Math.ceil(result.total / 10),
      });
    } catch (error) {
      toast.error("Failed to load bookings");
      console.error(error);
    }
  };

  useEffect(() => {
    // Update URL when status filter changes
    const params = new URLSearchParams();
    if (statusFilter !== "all") {
      params.set("status", statusFilter);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [statusFilter, pathname, router]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Card className="p-6">
        <CardHeader>
          <CardTitle>Service Requests</CardTitle>
          <CardDescription>Pending and active service requests</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Status Filter */}
          <div className="flex gap-2">
            <Button
              variant={statusFilter === "all" ? "default" : "outline"}
              onClick={() => setStatusFilter("all")}
              className="flex-1 py-2 rounded"
            >
              All
            </Button>

            {["requested", "accepted", "in-progress", "completed", "rejected", "cancelled"].map(
              (status) => (
                <Button
                  key={status}
                  variant={status === statusFilter ? "default" : "outline"}
                  onClick={() => setStatusFilter(status)}
                  className="flex-1 py-2 rounded"
                >
                  {status}
                </Button>
              )
            )}
          </div>

          {/* Bookings List */}
          {statusFilter !== "all" ? (
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">
                {bookings.length} request(s)
              </span>
            </div>
          ) : null}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {booking.customerName ? (
                        <div>
                          <span className="font-medium">{booking.customerName}</span>
                          <span className="text-xs text-muted-foreground">
                            {booking.customerEmail}
                          </span>
                        </div>
                      ) : (
                        "—"
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-3">
                      {booking.serviceImage ? (
                        <img
                          src={booking.serviceImage}
                          alt={booking.serviceTitle}
                          className="size-4 rounded"
                        />
                      ) : (
                        <div className="size-4 rounded bg-muted flex items-center justify-center text-xs text-muted-foreground">—</div>
                      )}

                      <span className="font-medium line-clamp-1">{booking.serviceTitle || "—"}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={
                        booking.status === "requested"
                          ? "secondary"
                          : booking.status === "accepted"
                            ? "default"
                            : booking.status === "in-progress"
                              ? "secondary"
                              : booking.status === "completed"
                                ? "success"
                                : booking.status === "rejected"
                                  ? "destructive"
                                  : booking.status === "cancelled"
                                    ? "muted"
                                    : "default"
                      }
                    >
                      {booking.status}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    {booking.preferredDate ? new Date(booking.preferredDate).toLocaleDateString() : "—"}
                  </TableCell>

                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-xs p-1"
                    >
                      <Link
                        href={`/dashboard/technician/requests/${booking.id}`}
                        className="text-xs text-muted-foreground hover:text-foreground"
                      >
                        View
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {bookings.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground p-6">
                    {statusFilter === "all"
                      ? "No service requests found."
                      : `No ${statusFilter} requests found.`}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}