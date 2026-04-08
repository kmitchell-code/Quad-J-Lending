export const APPLICATION_STATUSES = {
  SUBMITTED: "SUBMITTED",
  UNDER_REVIEW: "UNDER_REVIEW",
  APPROVED: "APPROVED",
  DENIED: "DENIED",
  FUNDED: "FUNDED",
} as const;

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  APPROVED: "Approved",
  DENIED: "Denied",
  FUNDED: "Funded",
};

export const LOAN_STATUSES = {
  ACTIVE: "ACTIVE",
  PAID_OFF: "PAID_OFF",
  DEFAULT: "DEFAULT",
  CLOSED: "CLOSED",
} as const;

export const LOAN_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Active",
  PAID_OFF: "Paid Off",
  DEFAULT: "Default",
  CLOSED: "Closed",
};

export const PAYMENT_STATUSES = {
  PENDING: "PENDING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
} as const;

export const PROPERTY_TYPES = [
  "Single Family",
  "Multi-Family",
  "Commercial",
  "Mixed Use",
  "Land",
  "Industrial",
  "Retail",
  "Office",
] as const;

export const LOAN_PURPOSES = [
  "Purchase",
  "Refinance",
  "Renovation",
  "Construction",
  "Cash Out",
  "Bridge to Permanent",
] as const;

export const CREDIT_SCORE_RANGES = [
  "Below 600",
  "600-649",
  "650-699",
  "700-749",
  "750+",
] as const;

export const BUSINESS_TYPES = [
  "LLC",
  "Corporation",
  "Sole Proprietorship",
  "Partnership",
  "S-Corp",
  "Trust",
  "Individual",
] as const;

export const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA",
  "HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC",
] as const;
