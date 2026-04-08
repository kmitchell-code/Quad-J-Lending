import { getAllApplications } from "@/actions/admin";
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
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";

function getStatusVariant(status: string) {
  switch (status) {
    case "SUBMITTED":
    case "UNDER_REVIEW":
      return "warning" as const;
    case "APPROVED":
    case "FUNDED":
      return "success" as const;
    case "DENIED":
      return "destructive" as const;
    default:
      return "secondary" as const;
  }
}

export default async function AdminApplicationsPage() {
  const applications = await getAllApplications();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Loan Applications</h1>
        <p className="text-muted-foreground">
          Review and manage all loan applications
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Applications</CardTitle>
          <CardDescription>
            {applications.length} total applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              No applications submitted yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Borrower</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Property Type</TableHead>
                  <TableHead>Credit Score</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell>
                      <Link
                        href={`/admin/applications/${app.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {app.user.firstName} {app.user.lastName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {app.user.email}
                      </p>
                    </TableCell>
                    <TableCell>
                      {formatCurrency(app.loanAmount)}
                    </TableCell>
                    <TableCell>{app.loanPurpose}</TableCell>
                    <TableCell>{app.propertyType}</TableCell>
                    <TableCell>{app.creditScoreRange}</TableCell>
                    <TableCell>{formatDate(app.createdAt)}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(app.status)}>
                        {APPLICATION_STATUS_LABELS[app.status]}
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
