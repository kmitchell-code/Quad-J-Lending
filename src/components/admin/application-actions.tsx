"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  updateApplicationStatus,
  createLoanFromApplication,
} from "@/actions/admin";
import {
  CheckCircle2,
  XCircle,
  Eye,
  Loader2,
  Landmark,
} from "lucide-react";

export function ApplicationActions({
  applicationId,
  currentStatus,
  loanAmount,
  adminNotes: initialNotes,
}: {
  applicationId: string;
  currentStatus: string;
  loanAmount: number;
  adminNotes: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [adminNotes, setAdminNotes] = useState(initialNotes);
  const [interestRate, setInterestRate] = useState("12");
  const [termMonths, setTermMonths] = useState("12");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleStatusUpdate(status: string) {
    setLoading(true);
    setError("");
    setSuccess("");

    const result = await updateApplicationStatus(
      applicationId,
      status,
      adminNotes
    );

    setLoading(false);

    if (result.success) {
      setSuccess(`Application ${status.toLowerCase().replace("_", " ")}`);
      router.refresh();
    }
  }

  async function handleCreateLoan() {
    setLoading(true);
    setError("");
    setSuccess("");

    const rate = parseFloat(interestRate) / 100;
    const term = parseInt(termMonths);

    if (isNaN(rate) || rate <= 0) {
      setError("Invalid interest rate");
      setLoading(false);
      return;
    }

    if (isNaN(term) || term <= 0) {
      setError("Invalid term");
      setLoading(false);
      return;
    }

    const result = await createLoanFromApplication(
      applicationId,
      rate,
      term
    );

    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setSuccess("Loan created and funded!");
      router.refresh();
    }
  }

  const isPending =
    currentStatus === "SUBMITTED" || currentStatus === "UNDER_REVIEW";
  const isApproved = currentStatus === "APPROVED";
  const isFinal = currentStatus === "FUNDED" || currentStatus === "DENIED";

  return (
    <div className="space-y-4">
      {/* Status Actions */}
      {isPending && (
        <Card>
          <CardHeader>
            <CardTitle>Review Application</CardTitle>
            <CardDescription>
              Approve or deny this loan application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Admin Notes</Label>
              <Textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add notes about this application..."
                rows={3}
              />
            </div>

            {currentStatus === "SUBMITTED" && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => handleStatusUpdate("UNDER_REVIEW")}
                disabled={loading}
              >
                <Eye className="mr-2 h-4 w-4" />
                Mark as Under Review
              </Button>
            )}

            <Separator />

            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => handleStatusUpdate("APPROVED")}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                )}
                Approve
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={() => handleStatusUpdate("DENIED")}
                disabled={loading}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Deny
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Loan (after approval) */}
      {isApproved && (
        <Card className="border-primary/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Landmark className="h-5 w-5 text-primary" />
              Fund This Loan
            </CardTitle>
            <CardDescription>
              Set the terms and create the loan
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-primary/10 p-3 text-sm">
              <span className="text-muted-foreground">Loan Amount: </span>
              <span className="font-semibold text-primary">
                ${loanAmount.toLocaleString()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rate">Interest Rate (%)</Label>
                <Input
                  id="rate"
                  type="number"
                  step="0.25"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="term">Term (months)</Label>
                <Input
                  id="term"
                  type="number"
                  value={termMonths}
                  onChange={(e) => setTermMonths(e.target.value)}
                />
              </div>
            </div>
            <Button
              className="w-full"
              onClick={handleCreateLoan}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Landmark className="mr-2 h-4 w-4" />
              )}
              Create & Fund Loan
            </Button>
          </CardContent>
        </Card>
      )}

      {isFinal && (
        <Card>
          <CardHeader>
            <CardTitle>Application Finalized</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This application has been{" "}
              {currentStatus === "FUNDED" ? "funded" : "denied"}.
            </p>
            {adminNotes && (
              <div className="mt-3 text-sm">
                <p className="text-muted-foreground">Notes:</p>
                <p>{adminNotes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-md bg-primary/10 p-3 text-sm text-primary">
          {success}
        </div>
      )}
    </div>
  );
}
