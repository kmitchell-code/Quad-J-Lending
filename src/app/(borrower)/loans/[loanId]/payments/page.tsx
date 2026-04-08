import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowLeft, CreditCard } from "lucide-react";
import { MakePaymentButton } from "@/components/payments/make-payment-button";

export default async function LoanPaymentsPage({
  params,
}: {
  params: Promise<{ loanId: string }>;
}) {
  const { loanId } = await params;
  const session = await auth();
  if (!session) redirect("/login");

  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: {
      payments: { orderBy: { dueDate: "asc" } },
    },
  });

  if (!loan || loan.userId !== session.user.id) notFound();

  const completedPayments = loan.payments.filter(
    (p) => p.status === "COMPLETED"
  );
  const pendingPayments = loan.payments.filter((p) => p.status === "PENDING");
  const totalPaid = completedPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/loans/${loanId}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Payments</h1>
          <p className="text-muted-foreground">
            Loan: {formatCurrency(loan.principalAmount)}
          </p>
        </div>
      </div>

      {/* Payment Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {formatCurrency(totalPaid)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Remaining Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(loan.remainingBalance)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Monthly Payment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(loan.monthlyPayment)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Make Payment */}
      {loan.status === "ACTIVE" && (
        <Card className="border-primary/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Make a Payment
            </CardTitle>
            <CardDescription>
              Pay your monthly installment or make an additional payment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MakePaymentButton
              loanId={loan.id}
              monthlyPayment={loan.monthlyPayment}
              remainingBalance={loan.remainingBalance}
            />
          </CardContent>
        </Card>
      )}

      {/* Payment Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Schedule</CardTitle>
          <CardDescription>
            {completedPayments.length} of {loan.payments.length} payments
            completed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Principal</TableHead>
                <TableHead>Interest</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Paid On</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loan.payments.map((payment, index) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">{index + 1}</TableCell>
                  <TableCell>
                    {payment.dueDate ? formatDate(payment.dueDate) : "—"}
                  </TableCell>
                  <TableCell>{formatCurrency(payment.amount)}</TableCell>
                  <TableCell>{formatCurrency(payment.principal)}</TableCell>
                  <TableCell>{formatCurrency(payment.interest)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        payment.status === "COMPLETED"
                          ? "success"
                          : payment.status === "FAILED"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {payment.status === "COMPLETED"
                        ? "Paid"
                        : payment.status === "FAILED"
                        ? "Failed"
                        : "Pending"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {payment.paidAt ? formatDate(payment.paidAt) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
