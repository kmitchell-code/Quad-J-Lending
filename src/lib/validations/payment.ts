import { z } from "zod";

export const makePaymentSchema = z.object({
  loanId: z.string().min(1, "Loan ID is required"),
  amount: z.coerce.number().min(1, "Payment amount must be at least $1"),
});

export type MakePaymentInput = z.infer<typeof makePaymentSchema>;
