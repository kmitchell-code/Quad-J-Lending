import { getAllLoans } from "@/actions/admin";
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

export default async function AdminLoansPage() {
  const loans = await getAllLoans();

  const totalPortfolio = loans
    .filter((l) => l.status === "ACTIVE")
    .reduce((sum, l) => sum + l.remainingBalance, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">All Loans</h1>
        <p className="text-muted-foreground">
          Manage all active and past loans • Portfolio:{" "}
          {formatCurrency(totalPortfolio)}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Loan Portfolio</CardTitle>
          <CardDescription>
            {loans.length} total loans
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loans.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              No loans created yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Borrower</TableHead>
                  <TableHead>Principal</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Term</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell>
                      <Link
                        href={`/admin/borrowers/${loan.userId}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {loan.user.firstName} {loan.user.lastName}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {formatCurrency(loan.principalAmount)}
                    </TableCell>
                    <TableCell>{formatPercent(loan.interestRate)}</TableCell>
                    <TableCell>{loan.termMonths} mo</TableCell>
                    <TableCell>
                      {formatCurrency(loan.remainingBalance)}
                    </TableCell>
                    <TableCell>{formatDate(loan.startDate)}</TableCell>
                    <TableCell>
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
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
