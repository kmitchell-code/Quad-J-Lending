import { getAllBorrowers } from "@/actions/admin";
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
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AdminBorrowersPage() {
  const borrowers = await getAllBorrowers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Borrowers</h1>
        <p className="text-muted-foreground">
          All registered borrowers on the platform
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Borrower Directory</CardTitle>
          <CardDescription>
            {borrowers.length} registered borrowers
          </CardDescription>
        </CardHeader>
        <CardContent>
          {borrowers.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              No borrowers registered yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Business</TableHead>
                  <TableHead>Applications</TableHead>
                  <TableHead>Active Loans</TableHead>
                  <TableHead>Total Balance</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {borrowers.map((borrower) => {
                  const activeLoans = borrower.loans.filter(
                    (l) => l.status === "ACTIVE"
                  );
                  const totalBalance = activeLoans.reduce(
                    (sum, l) => sum + l.remainingBalance,
                    0
                  );

                  return (
                    <TableRow key={borrower.id}>
                      <TableCell>
                        <Link
                          href={`/admin/borrowers/${borrower.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {borrower.firstName} {borrower.lastName}
                        </Link>
                      </TableCell>
                      <TableCell>{borrower.email}</TableCell>
                      <TableCell>
                        {borrower.profile?.businessName || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {borrower.applications.length}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            activeLoans.length > 0 ? "success" : "secondary"
                          }
                        >
                          {activeLoans.length}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {totalBalance > 0
                          ? formatCurrency(totalBalance)
                          : "—"}
                      </TableCell>
                      <TableCell>
                        {formatDate(borrower.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
