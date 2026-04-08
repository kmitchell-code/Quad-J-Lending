import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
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
import { formatCurrency, formatDate, formatPercent } from "@/lib/utils";
import { LOAN_STATUS_LABELS } from "@/lib/constants";
import { Landmark } from "lucide-react";

function getStatusVariant(status: string) {
  switch (status) {
    case "ACTIVE":
      return "success" as const;
    case "PAID_OFF":
      return "secondary" as const;
    case "DEFAULT":
      return "destructive" as const;
    default:
      return "secondary" as const;
  }
}

export default async function LoansPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const loans = await prisma.loan.findMany({
    where: { userId: session.user.id },
    include: { application: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Loans</h1>
        <p className="text-muted-foreground">
          View and manage your bridge loans
        </p>
      </div>

      {loans.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Landmark className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-semibold">No Loans Yet</h3>
            <p className="text-sm text-muted-foreground">
              Once your application is approved and funded, your loans will
              appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All Loans</CardTitle>
            <CardDescription>
              Click on a loan to view details and make payments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Principal</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Term</TableHead>
                  <TableHead>Monthly Payment</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell>
                      <Link
                        href={`/loans/${loan.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {formatCurrency(loan.principalAmount)}
                      </Link>
                    </TableCell>
                    <TableCell>{formatPercent(loan.interestRate)}</TableCell>
                    <TableCell>{loan.termMonths} mo</TableCell>
                    <TableCell>
                      {formatCurrency(loan.monthlyPayment)}
                    </TableCell>
                    <TableCell>
                      {formatCurrency(loan.remainingBalance)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(loan.status)}>
                        {LOAN_STATUS_LABELS[loan.status]}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
