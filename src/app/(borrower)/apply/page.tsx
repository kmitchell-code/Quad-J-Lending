"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { submitApplication } from "@/actions/application";
import {
  PROPERTY_TYPES,
  LOAN_PURPOSES,
  CREDIT_SCORE_RANGES,
  BUSINESS_TYPES,
  US_STATES,
} from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  DollarSign,
  Loader2,
  Send,
  User,
} from "lucide-react";

const STEPS = [
  { title: "Business Info", icon: User },
  { title: "Loan Details", icon: Building2 },
  { title: "Financials", icon: DollarSign },
  { title: "Review & Submit", icon: Send },
];

export default function ApplyPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    businessName: "",
    ein: "",
    businessType: "",
    loanAmount: "",
    loanPurpose: "",
    propertyAddress: "",
    propertyCity: "",
    propertyState: "",
    propertyZip: "",
    propertyType: "",
    estimatedPropertyValue: "",
    creditScoreRange: "",
    annualRevenue: "",
    existingDebtAmount: "",
    additionalNotes: "",
  });

  function updateField(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function canProceed(): boolean {
    if (step === 0) {
      return !!formData.businessName && !!formData.businessType;
    }
    if (step === 1) {
      return (
        !!formData.loanAmount &&
        !!formData.loanPurpose &&
        !!formData.propertyAddress &&
        !!formData.propertyCity &&
        !!formData.propertyState &&
        !!formData.propertyZip &&
        !!formData.propertyType &&
        !!formData.estimatedPropertyValue
      );
    }
    if (step === 2) {
      return !!formData.creditScoreRange && !!formData.annualRevenue;
    }
    return true;
  }

  async function handleSubmit() {
    setLoading(true);
    setError("");

    const result = await submitApplication({
      ...formData,
      loanAmount: parseFloat(formData.loanAmount),
      estimatedPropertyValue: parseFloat(formData.estimatedPropertyValue),
      annualRevenue: parseFloat(formData.annualRevenue),
      existingDebtAmount: parseFloat(formData.existingDebtAmount || "0"),
    });

    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setSubmitted(true);
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="rounded-full bg-primary/10 p-4 mb-6">
          <CheckCircle2 className="h-12 w-12 text-primary" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Application Submitted!</h1>
        <p className="text-muted-foreground text-center max-w-md mb-6">
          Your bridge loan application has been received. Our team will review
          it and get back to you within 24-48 hours.
        </p>
        <Button onClick={() => router.push("/dashboard")}>
          Go to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Apply for a Bridge Loan</h1>
        <p className="text-muted-foreground">
          Complete the form below to submit your application
        </p>
      </div>

      {/* Step Indicator */}
      <div className="space-y-3">
        <div className="flex justify-between">
          {STEPS.map((s, i) => (
            <div
              key={s.title}
              className={`flex items-center gap-2 text-sm ${
                i <= step ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                  i < step
                    ? "bg-primary text-primary-foreground"
                    : i === step
                    ? "border-2 border-primary text-primary"
                    : "border border-muted-foreground/30"
                }`}
              >
                {i < step ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  i + 1
                )}
              </div>
              <span className="hidden sm:inline">{s.title}</span>
            </div>
          ))}
        </div>
        <Progress value={((step + 1) / STEPS.length) * 100} />
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Step 1: Business Info */}
      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Business Information</CardTitle>
            <CardDescription>
              Tell us about your business or entity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="businessName">Business / Entity Name *</Label>
              <Input
                id="businessName"
                value={formData.businessName}
                onChange={(e) => updateField("businessName", e.target.value)}
                placeholder="ABC Real Estate LLC"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="businessType">Business Type *</Label>
              <Select
                id="businessType"
                value={formData.businessType}
                onChange={(e) => updateField("businessType", e.target.value)}
              >
                <option value="">Select business type...</option>
                {BUSINESS_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ein">EIN (Optional)</Label>
              <Input
                id="ein"
                value={formData.ein}
                onChange={(e) => updateField("ein", e.target.value)}
                placeholder="XX-XXXXXXX"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Loan Details */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Loan Details</CardTitle>
            <CardDescription>
              Tell us about the loan you need and the property
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="loanAmount">Loan Amount *</Label>
                <Input
                  id="loanAmount"
                  type="number"
                  value={formData.loanAmount}
                  onChange={(e) => updateField("loanAmount", e.target.value)}
                  placeholder="250000"
                  min="10000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="loanPurpose">Purpose *</Label>
                <Select
                  id="loanPurpose"
                  value={formData.loanPurpose}
                  onChange={(e) => updateField("loanPurpose", e.target.value)}
                >
                  <option value="">Select purpose...</option>
                  {LOAN_PURPOSES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="propertyAddress">Property Address *</Label>
              <Input
                id="propertyAddress"
                value={formData.propertyAddress}
                onChange={(e) =>
                  updateField("propertyAddress", e.target.value)
                }
                placeholder="123 Main St"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="propertyCity">City *</Label>
                <Input
                  id="propertyCity"
                  value={formData.propertyCity}
                  onChange={(e) =>
                    updateField("propertyCity", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="propertyState">State *</Label>
                <Select
                  id="propertyState"
                  value={formData.propertyState}
                  onChange={(e) =>
                    updateField("propertyState", e.target.value)
                  }
                >
                  <option value="">State...</option>
                  {US_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="propertyZip">ZIP *</Label>
                <Input
                  id="propertyZip"
                  value={formData.propertyZip}
                  onChange={(e) =>
                    updateField("propertyZip", e.target.value)
                  }
                  maxLength={5}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="propertyType">Property Type *</Label>
                <Select
                  id="propertyType"
                  value={formData.propertyType}
                  onChange={(e) =>
                    updateField("propertyType", e.target.value)
                  }
                >
                  <option value="">Select type...</option>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimatedPropertyValue">
                  Estimated Value *
                </Label>
                <Input
                  id="estimatedPropertyValue"
                  type="number"
                  value={formData.estimatedPropertyValue}
                  onChange={(e) =>
                    updateField("estimatedPropertyValue", e.target.value)
                  }
                  placeholder="350000"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Financial Info */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Financial Information</CardTitle>
            <CardDescription>
              Help us understand your financial position
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="creditScoreRange">Credit Score Range *</Label>
              <Select
                id="creditScoreRange"
                value={formData.creditScoreRange}
                onChange={(e) =>
                  updateField("creditScoreRange", e.target.value)
                }
              >
                <option value="">Select range...</option>
                {CREDIT_SCORE_RANGES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="annualRevenue">Annual Revenue *</Label>
                <Input
                  id="annualRevenue"
                  type="number"
                  value={formData.annualRevenue}
                  onChange={(e) =>
                    updateField("annualRevenue", e.target.value)
                  }
                  placeholder="500000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="existingDebtAmount">Existing Debt</Label>
                <Input
                  id="existingDebtAmount"
                  type="number"
                  value={formData.existingDebtAmount}
                  onChange={(e) =>
                    updateField("existingDebtAmount", e.target.value)
                  }
                  placeholder="0"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="additionalNotes">Additional Notes</Label>
              <Textarea
                id="additionalNotes"
                value={formData.additionalNotes}
                onChange={(e) =>
                  updateField("additionalNotes", e.target.value)
                }
                placeholder="Any additional information about your project or financial situation..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Review & Submit */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Review Your Application</CardTitle>
            <CardDescription>
              Please verify all information before submitting
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-primary">Business Info</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Business Name:</span>
                <span>{formData.businessName}</span>
                <span className="text-muted-foreground">Type:</span>
                <span>{formData.businessType}</span>
                {formData.ein && (
                  <>
                    <span className="text-muted-foreground">EIN:</span>
                    <span>{formData.ein}</span>
                  </>
                )}
              </div>
            </div>
            <div className="border-t pt-4 space-y-3">
              <h3 className="font-semibold text-primary">Loan Details</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Amount:</span>
                <span>{formatCurrency(parseFloat(formData.loanAmount || "0"))}</span>
                <span className="text-muted-foreground">Purpose:</span>
                <span>{formData.loanPurpose}</span>
                <span className="text-muted-foreground">Property:</span>
                <span>
                  {formData.propertyAddress}, {formData.propertyCity},{" "}
                  {formData.propertyState} {formData.propertyZip}
                </span>
                <span className="text-muted-foreground">Type:</span>
                <span>{formData.propertyType}</span>
                <span className="text-muted-foreground">Est. Value:</span>
                <span>
                  {formatCurrency(
                    parseFloat(formData.estimatedPropertyValue || "0")
                  )}
                </span>
              </div>
            </div>
            <div className="border-t pt-4 space-y-3">
              <h3 className="font-semibold text-primary">Financials</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Credit Score:</span>
                <span>{formData.creditScoreRange}</span>
                <span className="text-muted-foreground">Annual Revenue:</span>
                <span>
                  {formatCurrency(parseFloat(formData.annualRevenue || "0"))}
                </span>
                <span className="text-muted-foreground">Existing Debt:</span>
                <span>
                  {formatCurrency(
                    parseFloat(formData.existingDebtAmount || "0")
                  )}
                </span>
              </div>
              {formData.additionalNotes && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Notes: </span>
                  {formData.additionalNotes}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canProceed()}
          >
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Application
          </Button>
        )}
      </div>
    </div>
  );
}
