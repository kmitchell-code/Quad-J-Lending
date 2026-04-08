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
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDate, formatPercent } from "@/lib/utils";
import { LOAN_STATUS_LABELS } from "@/lib/constants";
import { ArrowLeft, CreditCard, Calendar, Percent, Clock } from "lucide-react";

export default async function LoanDetailPage({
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
      application: true,
      payments: { orderBy: { dueDate: "asc" } },
    },
  });

  if (!loan || loan.userId !== session.user.id) notFound();

  const completedPayments = loan.payments.filter(
    (p) => p.status === "COMPLETED"
  );
  const pendingPayments = loan.payments.filter((p) => p.status === "PENDING");
  const nextPayment = pendingPayments.find((p) => p.dueDate);

  const statusVariant =
    loan.status === "ACTIVE"
      ? "success"
      : loan.status === "DEFAULT"
      ? "destructive"
      : ("secondary" as const);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/loans">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">
            Loan — {formatCurrency(loan.principalAmount)}
          </h1>
          <p className="text-muted-foreground">
            {loan.application.loanPurpose} •{" "}
            {loan.application.propertyAddress}
          </p>
        </div>
        <Badge variant={statusVariant} className="ml-auto">
          {LOAN_STATUS_LABELS[loan.status]}
        </Badge>
      </div>

      {/* Loan Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Principal</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(loan.principalAmount)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Interest Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPercent(loan.interestRate)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Remaining Balance
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(loan.remainingBalance)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Monthly Payment
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(loan.monthlyPayment)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Loan Details */}
      <Card>
        <CardHeader>
          <CardTitle>Loan Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Term</span>
                <span className="font-medium">{loan.termMonths} months</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Start Date</span>
                <span className="font-medium">{formatDate(loan.startDate)}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Maturity Date</span>
                <span className="font-medium">
                  {formatDate(loan.maturityDate)}
                </span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payments Made</span>
                <span className="font-medium">{completedPayments.length}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payments Remaining</span>
                <span className="font-medium">{pendingPayments.length}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Property</span>
                <span className="font-medium text-right">
                  {loan.application.propertyType}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Next Payment & Action */}
      {loan.status === "ACTIVE" && nextPayment && (
        <Card className="border-primary/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Next Payment Due
                </CardTitle>
                <CardDescription>
                  {nextPayment.dueDate
                    ? formatDate(nextPayment.dueDate)
                    : "—"}
                </CardDescription>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(nextPayment.amount)}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Link href={`/loans/${loan.id}/payments`}>
              <Button className="w-full">
                <CreditCard className="mr-2 h-4 w-4" />
                View Payments & Make a Payment
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
