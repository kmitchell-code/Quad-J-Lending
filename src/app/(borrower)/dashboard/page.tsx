import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  APPLICATION_STATUS_LABELS,
  LOAN_STATUS_LABELS,
} from "@/lib/constants";
import {
  ArrowRight,
  CreditCard,
  FileText,
  Landmark,
  PlusCircle,
} from "lucide-react";

function getStatusVariant(status: string) {
  switch (status) {
    case "SUBMITTED":
    case "UNDER_REVIEW":
      return "info" as const;
    case "APPROVED":
    case "FUNDED":
    case "ACTIVE":
      return "success" as const;
    case "DENIED":
    case "DEFAULT":
      return "destructive" as const;
    default:
      return "secondary" as const;
  }
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const [applications, loans, recentPayments] = await Promise.all([
    prisma.loanApplication.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.loan.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payment.findMany({
      where: { userId: session.user.id, status: "COMPLETED" },
      orderBy: { paidAt: "desc" },
      take: 5,
    }),
  ]);

  const totalBalance = loans
    .filter((l) => l.status === "ACTIVE")
    .reduce((sum, l) => sum + l.remainingBalance, 0);

  const nextPayment = await prisma.payment.findFirst({
    where: {
      userId: session.user.id,
      status: "PENDING",
      dueDate: { not: null },
    },
    orderBy: { dueDate: "asc" },
    include: { loan: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome back, {session.user.name?.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your account
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
            <Landmark className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loans.filter((l) => l.status === "ACTIVE").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Balance
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalBalance)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Next Payment</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {nextPayment
                ? formatCurrency(nextPayment.amount)
                : "—"}
            </div>
            {nextPayment?.dueDate && (
              <p className="text-xs text-muted-foreground">
                Due {formatDate(nextPayment.dueDate)}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Applications</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{applications.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      {loans.length === 0 && applications.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10">
            <PlusCircle className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-semibold">
              Start Your First Application
            </h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              Apply for a bridge loan in minutes with our simple online form.
            </p>
            <Link href="/apply">
              <Button>
                Apply Now <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Recent Applications */}
      {applications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Applications</CardTitle>
            <CardDescription>Status of your loan applications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium">
                      {formatCurrency(app.loanAmount)} — {app.loanPurpose}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(app.createdAt)}
                    </p>
                  </div>
                  <Badge variant={getStatusVariant(app.status)}>
                    {APPLICATION_STATUS_LABELS[app.status]}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Loans */}
      {loans.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Your Loans</CardTitle>
                <CardDescription>Active and past loans</CardDescription>
              </div>
              <Link href="/loans">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loans.map((loan) => (
                <Link
                  key={loan.id}
                  href={`/loans/${loan.id}`}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent"
                >
                  <div>
                    <p className="font-medium">
                      {formatCurrency(loan.principalAmount)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {loan.termMonths} months at{" "}
                      {(loan.interestRate * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant={getStatusVariant(loan.status)}>
                      {LOAN_STATUS_LABELS[loan.status]}
                    </Badge>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Balance: {formatCurrency(loan.remainingBalance)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Payments */}
      {recentPayments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentPayments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium">
                      {formatCurrency(payment.amount)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {payment.paidAt ? formatDate(payment.paidAt) : "—"}
                    </p>
                  </div>
                  <Badge variant="success">Completed</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
