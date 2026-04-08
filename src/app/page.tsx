import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layout/header";
import {
  ArrowRight,
  Building2,
  Clock,
  DollarSign,
  Shield,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* Hero Section */}
      <section className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="inline-flex items-center rounded-full border bg-card px-4 py-1.5 text-sm text-muted-foreground">
            Fast & Flexible Bridge Financing
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Bridge Loans for{" "}
            <span className="text-primary">Real Estate</span> Investors &{" "}
            <span className="text-primary">Business</span> Owners
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Get the capital you need to seize opportunities. Quad-J Lending
            offers competitive bridge loans with fast approvals, flexible terms,
            and a streamlined digital experience.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="text-base">
                Apply Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="text-base">
                Sign In to Your Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-card/50 px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-12 text-center text-3xl font-bold">
            Why Choose Quad-J Lending?
          </h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Clock,
                title: "Fast Approvals",
                desc: "Get a decision in as little as 24-48 hours. We know time is money in real estate.",
              },
              {
                icon: DollarSign,
                title: "Competitive Rates",
                desc: "Bridge loan rates starting at 8.99% with flexible repayment terms up to 24 months.",
              },
              {
                icon: Building2,
                title: "All Property Types",
                desc: "We finance single-family, multi-family, commercial, mixed-use, and land projects.",
              },
              {
                icon: Shield,
                title: "Trusted Partner",
                desc: "Transparent terms, no hidden fees. Your dedicated loan officer guides you every step.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border bg-card p-6 text-center"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-2xl rounded-2xl border bg-card p-8 text-center md:p-12">
          <h2 className="mb-4 text-2xl font-bold md:text-3xl">
            Ready to Get Started?
          </h2>
          <p className="mb-6 text-muted-foreground">
            Complete our simple online application and get pre-qualified in minutes.
          </p>
          <Link href="/register">
            <Button size="lg">
              Start Your Application
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-4 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary">
              <span className="text-xs font-bold text-primary-foreground">
                QJ
              </span>
            </div>
            <span className="text-sm font-semibold">Quad-J Lending</span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Quad-J Lending. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
