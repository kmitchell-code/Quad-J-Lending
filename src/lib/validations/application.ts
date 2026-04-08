import { z } from "zod";

export const personalInfoSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  ein: z.string().optional().default(""),
  businessType: z.string().min(1, "Business type is required"),
});

export const loanDetailsSchema = z.object({
  loanAmount: z.coerce.number().min(10000, "Minimum loan amount is $10,000"),
  loanPurpose: z.string().min(1, "Loan purpose is required"),
  propertyAddress: z.string().min(1, "Property address is required"),
  propertyCity: z.string().min(1, "City is required"),
  propertyState: z.string().min(1, "State is required"),
  propertyZip: z.string().min(5, "Valid ZIP code is required"),
  propertyType: z.string().min(1, "Property type is required"),
  estimatedPropertyValue: z.coerce
    .number()
    .min(1, "Property value is required"),
});

export const financialInfoSchema = z.object({
  creditScoreRange: z.string().min(1, "Credit score range is required"),
  annualRevenue: z.coerce.number().min(0, "Annual revenue is required"),
  existingDebtAmount: z.coerce.number().min(0).default(0),
  additionalNotes: z.string().optional().default(""),
});

export const fullApplicationSchema = personalInfoSchema
  .merge(loanDetailsSchema)
  .merge(financialInfoSchema);

export type PersonalInfoInput = z.infer<typeof personalInfoSchema>;
export type LoanDetailsInput = z.infer<typeof loanDetailsSchema>;
export type FinancialInfoInput = z.infer<typeof financialInfoSchema>;
export type FullApplicationInput = z.infer<typeof fullApplicationSchema>;
