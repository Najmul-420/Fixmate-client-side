"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";

import { listAdminUsers, listAdminBookings, listAdminPayments } from "@/lib/dashboard-api";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePathname } from "next/navigation";

export default function AdminDashboard() {
  const pathname = usePathname();
  const router = useRouter();
  const [searchParams, setSearchParams] = useSearchParams();

  // Users table
  const [users, setUsers] = useState<any[]>([]);
  const [usersPagination, setUsersPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const loadUsers = async (page = 1) => {
    try {
      const result = await listAdminUsers({ page, limit: 20 });
      setUsers(result.data);
      setUsersPagination({
        page: result.pagination.page,
        limit: result.pagination.limit,
        total: result.pagination.total,
        totalPages: result.pagination.totalPages,
      });
    } catch (error) {
      toast.error("Failed to load users");
      console.error(error);
    }
  };

  useEffect(() => {
    loadUsers(1);
  }, [setSearchParams]);

  // Bookings table
  const [bookings, setBookings] = useState<any[]>([]);
  const [bookingsPagination, setBookingsPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const loadBookings = async (page = 1) => {
    try {
      const result = await listAdminBookings({ page, limit: 20 });
      setBookings(result.data);
      setBookingsPagination({
        page: result.pagination.page,
        limit: result.pagination.limit,
        total: result.pagination.total,
        totalPages: result.pagination.totalPages,
      });
    } catch (error) {
      toast.error("Failed to load bookings");
      console.error(error);
    }
  };

  useEffect(() => {
    loadBookings(1);
  }, [setSearchParams]);

  // Payments table
  const [payments, setPayments] = useState<any[]>([]);
  const [paymentsPagination, setPaymentsPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const loadPayments = async (page = 1) => {
    try {
      const result = await listAdminPayments({ page, limit: 20 });
      setPayments(result.data);
      setPaymentsPagination({
        page: result.pagination.page,
        limit: result.pagination.limit,
        total: result.pagination.total,
        totalPages: result.pagination.totalPages,
      });
    } catch (error) {
      toast.error("Failed to load payments");
      console.error(error);
    }
  };

  useEffect(() => {
    loadPayments(1);
  }, [setSearchParams]);

  // Sync URL params when state changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    // Could add filtering here
    router.push(`?${params.toString()}`, { scroll: false });
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] h-full">
        {/* Sidebar */}
        <div className="border-r border-border/50 flex flex-col h-fit bg-card/80 shadow-sm">
          <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground pb-3 px-4">Admin Panel</h2>
          
          <nav className="flex flex-col gap-2 px-4">
            <Link
              href="/dashboard/admin/users"
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                pathname.startsWith("/dashboard/admin/users")
                  ? "bg-blue-500/10 text-blue-600"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className="size-4" /> Users
            </Link>

            <Link
              href="/dashboard/admin/services"
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                pathname.startsWith("/dashboard/admin/services")
                  ? "bg-blue-500/10 text-blue-600"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className="size-4" /> Services
            </Link>

            <Link
              href="/dashboard/admin/bookings"
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                pathname.startsWith("/dashboard/admin/bookings")
                  ? "bg-blue-500/10 text-blue-600"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className="size-4" /> Bookings
            </Link>

            <Link
              href="/dashboard/admin/transactions"
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                pathname.startsWith("/dashboard/admin/transactions")
                  ? "bg-blue-500/10 text-blue-600"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className="size-4" /> Transactions
            </Link>
          </nav>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 h-full overflow-y-auto p-6">
          <h1 className="text-2xl font-semibold text-foreground mb-6">Admin Dashboard</h1>

          {/* Users Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>User Accounts</CardTitle>
              <CardDescription>Manage customer and technician accounts</CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-muted-foreground">Total users: {usersPagination.total}</span>
              </div>

              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Plan</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.name || "—"}</TableCell>
                      <TableCell>{user.email || "—"}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            user.role === "admin"
                              ? "destructive"
                              : user.role === "technician"
                                ? "secondary"
                                : "default"
                          }
                        >
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.plan || "free"}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-xs p-1"
                        >
                          <Link
                            href="/dashboard/admin/users"
                            className="text-xs text-muted-foreground hover:text-foreground"
                          >
                            Manage
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {users.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground p-6">
                        No accounts found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {/* Pagination */}
              {usersPagination.total > 20 && (
                <div className="mt-3 flex justify-center items-center">
                  {usersPagination.page > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setUsersPagination((prev) => ({
                        ...prev,
                        page: Math.max(1, prev.page - 1),
                      }))}
                      disabled={prev.page <= 1}
                    >
                      Prev
                    </Button>
                  )}

                  <span className="mx-2 text-xs text-muted-foreground">
                    Page {usersPagination.page} of {usersPagination.totalPages}
                  </span>

                  {usersPagination.page < usersPagination.totalPages && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setUsersPagination((prev) => ({
                        ...prev,
                        page: Math.min(usersPagination.totalPages, prev.page + 1),
                      }))}
                      disabled={prev.page >= usersPagination.totalPages}
                    >
                      Next
                    </Button>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Bookings Section */}
          <Card>
            <CardHeader>
              <CardTitle>All Bookings</CardTitle>
              <CardDescription>View all repair bookings across the platform</CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-muted-foreground">Total bookings: {bookingsPagination.total}</span>
              </div>

              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Customer</TableCell>
                    <TableCell>Service</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Technician</TableCell>
                    <TableCell>Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>{booking.customerName || "—"}</TableCell>
                      <TableCell>{booking.serviceTitle || "—"}</TableCell>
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
                      <TableCell>{booking.technicianName || "—"}</TableCell>
                      <TableCell>{booking.finalAmount ? `$${booking.finalAmount}` : "—"}</TableCell>
                    </TableRow>
                  ))}
                  {bookings.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground p-6">
                        No bookings found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Payments Section */}
          <Card>
            <CardHeader>
              <CardTitle>Transactions</CardTitle>
              <CardDescription>View all payment transactions</CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-muted-foreground">Total transactions: {paymentsPagination.total}</span>
              </div>

              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Booking ID</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>{payment.bookingId || "—"}</TableCell>
                      <TableCell>{payment.customerName || "—"}</TableCell>
                      <TableCell>{payment.amount ? `$${payment.amount}` : "—"}</TableCell>
                      <TableCell>
                        <Badge
                          variant={payment.status === "succeeded" ? "success" : "default"}
                        >
                          {payment.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                  {payments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground p-6">
                        No transactions found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}