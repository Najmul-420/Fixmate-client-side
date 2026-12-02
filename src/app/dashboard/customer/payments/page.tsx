"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function CustomerPaymentsPage() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [payments, setPayments] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const loadPayments = async (page = 1) => {
    try {
      const response = await fetch(
        `/api/payments/history?page=${page}&limit=${10}`,
        {
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load payments");
      }

      const result = await response.json();
      setPayments(result.data);
      setPagination({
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
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Card className="p-6">
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <CardDescription>Your payment transactions</CardDescription>
        </CardHeader>

        <CardContent>
          {payments.length === 0 ? (
            <p className="text-muted-foreground p-4">
              No payment history found.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Booking</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      {payment.transactionId || "—"}
                    </TableCell>
                    <TableCell>
                      {payment.bookingTitle || "—"}
                    </TableCell>
                    <TableCell>
                      {payment.amount ? `$${payment.amount}` : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={payment.status === "succeeded" ? "success" : "default"}
                      >
                        {payment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {payment.date ? new Date(payment.date).toLocaleDateString() : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {/* Pagination */}
          {pagination.total > 10 && (
            <div className="mt-4 flex justify-center items-center">
              {pagination.page > 1 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPagination((prev) => ({
                    ...prev,
                    page: Math.max(1, prev.page - 1),
                  }))}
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
                  size="sm"
                  onClick={() => setPagination((prev) => ({
                    ...prev,
                    page: Math.min(pagination.totalPages, prev.page + 1),
                  }))}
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