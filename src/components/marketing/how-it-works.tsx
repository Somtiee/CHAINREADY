import Link from "next/link";
import {
  ArrowRight,
  Check,
  CircleAlert,
  FileCode2,
  Fingerprint,
  ScanLine,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/marketing/section-heading";

const STEPS = [
  {
    number: "01",
    label: "Input",
    icon: FileCode2,
    title: "Paste the source",
    description:
      "Drop in a Solidity file and pick the QIE network you are targeting. No wallet, account, or upload required.",
    visual: (
      <div className="rounded-lg border border-border bg-background/80 p-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-muted-foreground">PayrollVault.sol</span>
          <Badge variant="outline">QIE Testnet</Badge>
        </div>
        <div className="mt-2 space-y-1 font-mono text-[10px] leading-5 text-muted-foreground/80">
          <p>
            <span className="mr-2 text-muted-foreground/35">01</span>
            {"// SPDX-License-Identifier: MIT"}
          </p>
          <p>
            <span className="mr-2 text-muted-foreground/35">02</span>pragma solidity ^0.8.19;
          </p>
          <p>
            <span className="mr-2 text-muted-foreground/35">03</span>contract PayrollVault {"{"}
          </p>
          <p className="text-muted-foreground/35">…</p>
        </div>
      </div>
    ),
  },
  {
    number: "02",
    label: "Review",
    icon: ScanLine,
    title: "Read the signals",
    description:
      "Get a weighted score, category breakdown, and line-level findings with a concrete next step for each one.",
    visual: (
      <div className="space-y-2">
        <div className="flex items-center gap-2 rounded-md border border-border bg-background/80 px-2.5 py-2">
          <CircleAlert className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />
          <span className="flex-1 text-[10px]">tx.origin authorization</span>
          <Badge variant="danger">High</Badge>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-border bg-background/80 px-2.5 py-2">
          <TriangleAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
          <span className="flex-1 text-[10px]">Reentrancy guard</span>
          <Badge variant="warning">Medium</Badge>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-border bg-background/80 px-2.5 py-2">
          <Check className="size-3.5 shrink-0 text-success" aria-hidden="true" />
          <span className="flex-1 text-[10px]">SPDX license</span>
          <Badge variant="success">Pass</Badge>
        </div>
      </div>
    ),
  },
  {
    number: "03",
    label: "Proof",
    icon: Fingerprint,
    title: "Seal and verify",
    description:
      "Seal the report with a SHA-256 fingerprint, save it to a local project, and verify the file later without the original source.",
    visual: (
      <div className="rounded-lg border border-border bg-background/80 p-3">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-md bg-brand/12 text-brand-strong dark:text-brand">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-medium">Report sealed</p>
            <p className="truncate font-mono text-[9px] text-muted-foreground">
              SHA-256 · 4f8a19c2e7b3…
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5 rounded-md border border-success/20 bg-success/8 px-2 py-1.5 text-[9px] text-success">
          <Check className="size-3" aria-hidden="true" />
          Integrity verified
        </div>
      </div>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section-pad">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="How it works"
            title="From source to sealed evidence in three steps."
            description="The Phase 1 workflow is deliberately small: no account, no upload, no black box."
          />
          <Button asChild variant="outline" className="shrink-0">
            <Link href="/scan">
              Start a scan
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="relative mt-12 grid gap-4 lg:grid-cols-3">
          <div
            className="pointer-events-none absolute top-[4.5rem] right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-border to-transparent lg:block"
            aria-hidden="true"
          />
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="relative flex flex-col rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-brand-strong [&_svg]:size-4 dark:text-brand">
                  <step.icon aria-hidden="true" />
                </span>
                <div className="text-right">
                  <p className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                    {step.label}
                  </p>
                  <p className="font-mono text-xl font-medium tracking-[-0.04em] text-foreground/20">
                    {step.number}
                  </p>
                </div>
              </div>
              <h3 className="mt-4 text-base font-semibold tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
              <div className="mt-5 flex-1">{step.visual}</div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          Phase 1 analyzes source statically. Deployed-bytecode checks, explorer verification,
          and on-chain attestations are explicitly labeled in the roadmap.
        </p>
      </div>
    </section>
  );
}
