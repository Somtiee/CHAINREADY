import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CircleDollarSign,
  Minus,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { PricingCards } from "@/components/pricing/pricing-cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "ChainReady's core tools are free. Proposed $9 Pro and $29 Team plans are clearly labeled roadmap previews with no checkout or recurring billing.",
};

const MATRIX: {
  capability: string;
  developer: "yes" | "no" | "planned";
  studio: "yes" | "no" | "planned";
  organization: "yes" | "no" | "planned";
}[] = [
  { capability: "Unlimited local readiness scans", developer: "yes", studio: "yes", organization: "yes" },
  { capability: "26 static source checks", developer: "yes", studio: "yes", organization: "yes" },
  { capability: "SHA-256 report sealing", developer: "yes", studio: "yes", organization: "yes" },
  { capability: "Offline report verification", developer: "yes", studio: "yes", organization: "yes" },
  { capability: "Local projects and comparisons", developer: "yes", studio: "yes", organization: "yes" },
  { capability: "QIE RPC health checks", developer: "yes", studio: "yes", organization: "yes" },
  { capability: "Cloud-synced history", developer: "yes", studio: "planned", organization: "planned" },
  { capability: "Team workspaces and roles", developer: "no", studio: "planned", organization: "planned" },
  { capability: "Release Passport commitments", developer: "yes", studio: "yes", organization: "yes" },
  { capability: "Read-only CLI and CI policy", developer: "yes", studio: "yes", organization: "yes" },
  { capability: "SSO and SCIM", developer: "no", studio: "no", organization: "planned" },
  { capability: "Audit logs and retention controls", developer: "no", studio: "no", organization: "planned" },
  { capability: "Priority support and SLA", developer: "no", studio: "no", organization: "planned" },
];

const BILLING_FAQ = [
  {
    question: "Is the Developer plan really free?",
    answer:
      "Yes. The current build has no billing, checkout, or plan enforcement. Public scanning and verification remain available without an account; optional cloud persistence requires wallet authentication when configured.",
  },
  {
    question: "Can I buy Pro or Team now?",
    answer:
      "No. Both are product previews with disabled buttons. Billing remains future roadmap work, and the proposed $9 and $29 prices are not an active offer.",
  },
  {
    question: "Do I need a credit card to scan?",
    answer:
      "No. The scanner does not ask for payment details, an email address, or a wallet connection.",
  },
  {
    question: "Will the free plan stay free?",
    answer:
      "The public tooling is free. Future paid plans are intended for team collaboration; local analysis, QIE reconnaissance, and report verification remain the product foundation.",
  },
];

function MatrixCell({ value }: { value: "yes" | "no" | "planned" }) {
  if (value === "yes") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-success">
        <Check className="size-3.5" aria-hidden="true" />
        Included
      </span>
    );
  }
  if (value === "planned") {
    return <Badge variant="outline">Planned</Badge>;
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <Minus className="size-3.5" aria-hidden="true" />
      Not included
    </span>
  );
}

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Pricing"
        title="Free where it counts. Honest about what's next."
        description="The public source tools, read-only QIE scanner, reports, CLI, and CI are free. Optional cloud and passport features require deployment configuration. Paid plans remain previews."
        actions={
          <>
            <Badge variant="brand">
              <CircleDollarSign className="size-3" />
              No recurring billing
            </Badge>
            <Button asChild>
              <Link href="/scan">
                Start scanning
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </>
        }
      />

      <div className="container-page py-10 lg:py-14">
        <PricingCards />

        <p className="mt-6 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Pro and Team are roadmap previews. No checkout, subscription, or premium entitlement is
          implemented. Optional QUSDC support remains production-disabled pending treasury review.
        </p>

        <section className="mt-14" aria-labelledby="compare-plans-heading">
          <div>
            <p className="eyebrow">Plan comparison</p>
            <h2
              id="compare-plans-heading"
              className="mt-2 text-2xl font-semibold tracking-[-0.035em] sm:text-3xl"
            >
              What is live, and what is still planned.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              The matrix separates shipped developer capabilities from future team features.
              “Planned” does not mean available.
            </p>
          </div>

          <div className="mt-5 hidden overflow-hidden rounded-xl border border-border md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[220px]">Capability</TableHead>
                  <TableHead>Free</TableHead>
                  <TableHead>Pro</TableHead>
                  <TableHead>Team</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MATRIX.map((row) => (
                  <TableRow key={row.capability}>
                    <TableCell className="text-sm">{row.capability}</TableCell>
                    <TableCell>
                      <MatrixCell value={row.developer} />
                    </TableCell>
                    <TableCell>
                      <MatrixCell value={row.studio} />
                    </TableCell>
                    <TableCell>
                      <MatrixCell value={row.organization} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="mt-5 grid gap-3 md:hidden">
            {MATRIX.map((row) => (
              <div key={row.capability} className="control-panel rounded-xl p-4">
                <p className="text-sm font-semibold">{row.capability}</p>
                <dl className="mt-3 grid gap-2">
                  {([
                    ["Developer", row.developer],
                    ["Pro", row.studio],
                    ["Team", row.organization],
                  ] as const).map(([label, value]) => (
                    <div key={label} className="flex min-h-10 items-center justify-between gap-3 border-t border-border pt-2">
                      <dt className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{label}</dt>
                      <dd><MatrixCell value={value} /></dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14" aria-labelledby="billing-faq-heading">
          <p className="eyebrow">Billing questions</p>
          <h2
            id="billing-faq-heading"
            className="mt-2 text-2xl font-semibold tracking-[-0.035em] sm:text-3xl"
          >
            No surprises at checkout.
          </h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {BILLING_FAQ.map((item) => (
              <div key={item.question} className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold tracking-[-0.01em]">{item.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            For the full roadmap and scope boundary, read the{" "}
            <Link href="/docs#roadmap" className="font-medium text-foreground underline underline-offset-4">
              documentation
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  );
}
