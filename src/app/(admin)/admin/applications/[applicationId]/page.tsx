import { getApplicationById } from "@/actions/admin";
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
import { formatCurrency, formatDate } from "@/lib/utils";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { ArrowLeft } from "lucide-react";
import { ApplicationActions } from "@/components/admin/application-actions";

export default async function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ applicationId: string }>;
}) {
  const { applicationId } = await params;
  const application = await getApplicationById(applicationId);

  if (!application) notFound();

  const statusVariant =
    application.status === "SUBMITTED" || application.status === "UNDER_REVIEW"
      ? "warning"
      : application.status === "APPROVED" || application.status === "FUNDED"
      ? "success"
      : application.status === "DENIED"
      ? "destructive"
      : ("secondary" as const);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/applications">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">
            Application — {application.user.firstName}{" "}
            {application.user.lastName}
          </h1>
          <p className="text-muted-foreground">
            Submitted {formatDate(application.createdAt)}
          </p>
        </div>
        <Badge variant={statusVariant}>
          {APPLICATION_STATUS_LABELS[application.status]}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Application Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Borrower Info */}
          <Card>
            <CardHeader>
              <CardTitle>Borrower Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Name:</span>
                <span>
                  {application.user.firstName} {application.user.lastName}
                </span>
                <span className="text-muted-foreground">Email:</span>
                <span>{application.user.email}</span>
                <span className="text-muted-foreground">Phone:</span>
                <span>{application.user.phone || "—"}</span>
                <span className="text-muted-foreground">Business:</span>
                <span>{application.businessName || "—"}</span>
                <span className="text-muted-foreground">Business Type:</span>
                <span>{application.businessType || "—"}</span>
                <span className="text-muted-foreground">EIN:</span>
                <span>{application.ein || "—"}</span>
              </div>
            </CardContent>
          </Card>

          {/* Loan Details */}
          <Card>
            <CardHeader>
              <CardTitle>Loan Request Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Loan Amount:</span>
                <span className="font-semibold text-primary">
                  {formatCurrency(application.loanAmount)}
                </span>
                <span className="text-muted-foreground">Purpose:</span>
                <span>{application.loanPurpose}</span>
                <span className="text-muted-foreground">Property Address:</span>
                <span>
                  {application.propertyAddress}, {application.propertyCity},{" "}
                  {application.propertyState} {application.propertyZip}
                </span>
                <span className="text-muted-foreground">Property Type:</span>
                <span>{application.propertyType}</span>
                <span className="text-muted-foreground">
                  Estimated Value:
                </span>
                <span>
                  {formatCurrency(application.estimatedPropertyValue)}
                </span>
                <span className="text-muted-foreground">LTV Ratio:</span>
                <span>
                  {(
                    (application.loanAmount /
                      application.estimatedPropertyValue) *
                    100
                  ).toFixed(1)}
                  %
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Financial Info */}
          <Card>
            <CardHeader>
              <CardTitle>Financial Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Credit Score:</span>
                <span>{application.creditScoreRange}</span>
                <span className="text-muted-foreground">Annual Revenue:</span>
                <span>{formatCurrency(application.annualRevenue)}</span>
                <span className="text-muted-foreground">Existing Debt:</span>
                <span>
                  {formatCurrency(application.existingDebtAmount)}
                </span>
                <span className="text-muted-foreground">
                  Debt-to-Revenue:
                </span>
                <span>
                  {application.annualRevenue > 0
                    ? (
                        (application.existingDebtAmount /
                          application.annualRevenue) *
                        100
                      ).toFixed(1) + "%"
                    : "—"}
                </span>
              </div>
              {application.additionalNotes && (
                <>
                  <Separator />
                  <div className="text-sm">
                    <p className="text-muted-foreground mb-1">
                      Additional Notes:
                    </p>
                    <p>{application.additionalNotes}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Actions Sidebar */}
        <div>
          <ApplicationActions
            applicationId={application.id}
            currentStatus={application.status}
            loanAmount={application.loanAmount}
            adminNotes={application.adminNotes}
          />
        </div>
      </div>
    </div>
  );
}
