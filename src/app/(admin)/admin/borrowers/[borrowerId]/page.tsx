import { getBorrowerById } from "@/actions/admin";
import { notFound } from "next/navigation";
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
import {
  APPLICATION_STATUS_LABELS,
  LOAN_STATUS_LABELS,
} from "@/lib/constants";
import { ArrowLeft } from "lucide-react";

export default async function AdminBorrowerDetailPage({
  params,
}: {
  params: Promise<{ borrowerId: string }>;
}) {
  const { borrowerId } = await params;
  const borrower = await getBorrowerById(borrowerId);

  if (!borrower) notFound();

  const activeLoans = borrower.loans.filter((l) => l.status === "ACTIVE");
  const totalBalance = activeLoans.reduce(
    (sum, l) => sum + l.remainingBalance,
    0
  );
  const totalPaid = borrower.loans
    .flatMap((l) => l.payments)
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/borrowers">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">
            {borrower.firstName} {borrower.lastName}
          </h1>
          <p className="text-muted-foreground">{borrower.email}</p>
        </div>
      </div>

      {/* Profile Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {borrower.applications.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeLoans.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Total Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalBalance)}
            </div>
          </CardContent>
        </Card>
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
      </div>

      {/* Borrower Info */}
      <Card>
        <CardHeader>
          <CardTitle>Borrower Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span>{borrower.phone || "—"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Business</span>
                <span>{borrower.profile?.businessName || "—"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Business Type</span>
                <span>{borrower.profile?.businessType || "—"}</span>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">EIN</span>
                <span>{borrower.profile?.ein || "—"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Joined</span>
                <span>{formatDate(borrower.createdAt)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Applications */}
      <Card>
        <CardHeader>
          <CardTitle>Applications</CardTitle>
          <CardDescription>
            All loan applications from this borrower
          </CardDescription>
        </CardHeader>
        <CardContent>
          {borrower.applications.length === 0 ? (
            <p className="text-sm text-muted-foreground">No applications.</p>
          ) : (
            <div className="space-y-3">
              {borrower.applications.map((app) => (
                <Link
                  key={app.id}
                  href={`/admin/applications/${app.id}`}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent"
                >
                  <div>
                    <p className="font-medium">
                      {formatCurrency(app.loanAmount)} — {app.loanPurpose}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(app.createdAt)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      app.status === "APPROVED" || app.status === "FUNDED"
                        ? "success"
                        : app.status === "DENIED"
                        ? "destructive"
                        : "warning"
                    }
                  >
                    {APPLICATION_STATUS_LABELS[app.status]}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loans */}
      <Card>
        <CardHeader>
          <CardTitle>Loans</CardTitle>
          <CardDescription>All loans for this borrower</CardDescription>
        </CardHeader>
        <CardContent>
          {borrower.loans.length === 0 ? (
            <p className="text-sm text-muted-foreground">No loans.</p>
          ) : (
            <div className="space-y-3">
              {borrower.loans.map((loan) => (
                <div
                  key={loan.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium">
                      {formatCurrency(loan.principalAmount)} at{" "}
                      {formatPercent(loan.interestRate)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {loan.termMonths} months • Balance:{" "}
                      {formatCurrency(loan.remainingBalance)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      loan.status === "ACTIVE"
                        ? "success"
                        : loan.status === "DEFAULT"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {LOAN_STATUS_LABELS[loan.status]}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
