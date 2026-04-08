"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPaymentIntent, recordPayment } from "@/actions/payment";
import { formatCurrency } from "@/lib/utils";
import { CreditCard, Loader2, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function MakePaymentButton({
  loanId,
  monthlyPayment,
  remainingBalance,
}: {
  loanId: string;
  monthlyPayment: number;
  remainingBalance: number;
}) {
  const router = useRouter();
  const [amount, setAmount] = useState(monthlyPayment.toFixed(2));
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handlePayment() {
    setLoading(true);
    setError("");

    const paymentAmount = parseFloat(amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      setError("Please enter a valid amount");
      setLoading(false);
      return;
    }

    if (paymentAmount > remainingBalance) {
      setError("Amount exceeds remaining balance");
      setLoading(false);
      return;
    }

    const result = await createPaymentIntent(loanId, paymentAmount);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    // In a real app, you'd use Stripe Elements here to confirm the payment.
    // For demo purposes, we'll simulate a successful payment.
    const recordResult = await recordPayment(
      loanId,
      paymentAmount,
      `demo_${Date.now()}`
    );

    setLoading(false);

    if (recordResult.error) {
      setError(recordResult.error);
    } else {
      setSuccess(true);
      setTimeout(() => {
        router.refresh();
        setSuccess(false);
      }, 2000);
    }
  }

  if (success) {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-primary/10 p-4">
        <CheckCircle2 className="h-6 w-6 text-primary" />
        <div>
          <p className="font-medium text-primary">Payment Successful!</p>
          <p className="text-sm text-muted-foreground">
            {formatCurrency(parseFloat(amount))} has been applied to your loan.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <div className="flex-1 space-y-2">
          <Label htmlFor="amount">Payment Amount</Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            min="1"
            max={remainingBalance}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Monthly payment: {formatCurrency(monthlyPayment)} | Remaining:{" "}
            {formatCurrency(remainingBalance)}
          </p>
        </div>
      </div>
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setAmount(monthlyPayment.toFixed(2))}
        >
          Monthly ({formatCurrency(monthlyPayment)})
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setAmount(remainingBalance.toFixed(2))}
        >
          Pay Off ({formatCurrency(remainingBalance)})
        </Button>
      </div>
      <Button onClick={handlePayment} disabled={loading} className="w-full">
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <CreditCard className="mr-2 h-4 w-4" />
        )}
        Pay {formatCurrency(parseFloat(amount) || 0)}
      </Button>
      <p className="text-xs text-center text-muted-foreground">
        Payments are processed securely via Stripe. In demo mode, payments are simulated.
      </p>
    </div>
  );
}
