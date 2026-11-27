import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileCode2,
  Fingerprint,
  Gauge,
  GitCompareArrows,
  LockKeyhole,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/marketing/section-heading";
import { cn } from "@/lib/utils";

const CATEGORY_ROWS = [
  { label: "Security", score: 68 },
  { label: "Access control", score: 50 },
  { label: "Deployment", score: 83 },
  { label: "Code quality", score: 50 },
];

export function FeatureGrid() {
  return (
    <section id="product" className="section-pad border-t border-border bg-surface/25">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="The readiness layer"
            title="Everything you need to defend a deployment decision."
            description="Not another dashboard. A focused set of signals, evidence, and proof that survives the handoff to reviewers."
          />
          <Link
            href="/scan"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
          >
            Try the scanner
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          <FeatureCard
            className="lg:col-span-2"
            icon={<Gauge aria-hidden="true" />}
            title="A readiness score you can explain"
            description="Weighted categories, explicit checks, and a score cap when high-impact signals are found. No black-box letter grade."
          >
            <div className="rounded-xl border border-border bg-background/80 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium">Sample readiness breakdown</p>
                  <p className="mt-0.5 font-mono text-[9px] text-muted-foreground">
                    PayrollVault.sol · static source
                  </p>
                </div>
                <Badge variant="warning">At risk</Badge>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {CATEGORY_ROWS.map((row) => (
                  <div key={row.label}>
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">{row.label}</span>
                      <span className="font-mono text-foreground/75">{row.score}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          row.score >= 80
                            ? "bg-success"
                            : row.score >= 60
                              ? "bg-brand-strong"
                              : "bg-warning",
                        )}
                        style={{ width: `${row.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </FeatureCard>

          <FeatureCard
            icon={<FileCode2 aria-hidden="true" />}
            title="Findings with line-level evidence"
            description="Every signal points to the source line that triggered it, with a practical next step."
          >
            <div className="overflow-hidden rounded-xl border border-border bg-[oklch(0.16_0.014_145)]">
              <div className="flex items-center justify-between border-b border-white/8 px-3 py-2">
                <span className="font-mono text-[10px] text-white/40">PayrollVault.sol</span>
                <Badge variant="danger">High</Badge>
              </div>
              <div className="space-y-0.5 px-3 py-3 font-mono text-[10.5px] leading-5 text-white/70">
                <p>
                  <span className="mr-2 text-white/20">34</span>
                  function emergencyExit() external {"{"}
                </p>
                <p className="rounded bg-destructive/15 px-1 text-[oklch(0.86_0.12_25)]">
                  <span className="mr-2 text-white/20">35</span>
                  require(tx.origin == owner, &quot;not owner&quot;);
                </p>
                <p>
                  <span className="mr-2 text-white/20">36</span>
                  selfdestruct(payable(owner));
                </p>
                <p>
                  <span className="mr-2 text-white/20">37</span>
                  {"}"}
                </p>
              </div>
            </div>
          </FeatureCard>

          <FeatureCard
            icon={<Fingerprint aria-hidden="true" />}
            title="Reports that prove themselves"
            description="Seal a report with SHA-256. If one field changes, verification fails — no screenshots required."
          >
            <div className="rounded-xl border border-border bg-background/80 p-3.5">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-md bg-brand/12 text-brand-strong dark:text-brand">
                  <Fingerprint className="size-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium">Report fingerprint</p>
                  <p className="truncate font-mono text-[10px] text-muted-foreground">
                    4f8a19c2e7b3…c91e0a7d
                  </p>
                </div>
                <Badge variant="success">
                  <Check className="size-2.5" />
                  Sealed
                </Badge>
              </div>
            </div>
          </FeatureCard>

          <FeatureCard
            icon={<LockKeyhole aria-hidden="true" />}
            title="Local by default"
            description="Source is analyzed in the browser. Reports store hashes and findings, not your contract source."
          >
            <div className="flex items-center justify-between rounded-xl border border-border bg-background/80 px-3 py-4 text-center">
              <div>
                <FileCode2 className="mx-auto size-4 text-muted-foreground" aria-hidden="true" />
                <p className="mt-1.5 font-mono text-[9px] text-muted-foreground">SOURCE</p>
              </div>
              <ArrowRight className="size-3 text-muted-foreground/40" aria-hidden="true" />
              <div>
                <ShieldCheck className="mx-auto size-4 text-brand-strong dark:text-brand" aria-hidden="true" />
                <p className="mt-1.5 font-mono text-[9px] text-muted-foreground">BROWSER</p>
              </div>
              <ArrowRight className="size-3 text-muted-foreground/40" aria-hidden="true" />
              <div>
                <Fingerprint className="mx-auto size-4 text-muted-foreground" aria-hidden="true" />
                <p className="mt-1.5 font-mono text-[9px] text-muted-foreground">HASH</p>
              </div>
            </div>
          </FeatureCard>

          <FeatureCard
            icon={<Radio aria-hidden="true" />}
            title="QIE-aware from block one"
            description="Mainnet and testnet are first-class. Live RPC health checks confirm chain ID, block height, and gas price."
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border border-border bg-background/80 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-brand-strong" />
                  <span className="text-[11px] font-medium">QIE Mainnet</span>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground">1990</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border bg-background/80 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-warning" />
                  <span className="text-[11px] font-medium">QIE Testnet</span>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground">1983</span>
              </div>
            </div>
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-3"
            icon={<GitCompareArrows aria-hidden="true" />}
            title="Evidence that survives the handoff"
            description="Scan, seal, and compare builds without turning the release review into a scavenger hunt."
          >
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Scan the source",
                  body: "Static signals are evaluated locally and mapped to line-level evidence.",
                },
                {
                  step: "02",
                  title: "Seal the report",
                  body: "A canonical SHA-256 fingerprint makes later changes detectable.",
                },
                {
                  step: "03",
                  title: "Compare and verify",
                  body: "Check the report file, compare builds, and keep the evidence with the project.",
                },
              ].map((item) => (
                <div key={item.step} className="rounded-lg border border-border bg-background/70 p-4">
                  <span className="font-mono text-[10px] text-brand-strong dark:text-brand">
                    {item.step}
                  </span>
                  <h4 className="mt-2 text-sm font-medium">{item.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              ))}
            </div>
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  children,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "card-lift flex flex-col rounded-xl border border-border bg-card p-5",
        className,
      )}
    >
      <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-brand-strong [&_svg]:size-4 dark:text-brand">
        {icon}
      </div>
      <h3 className="mt-4 text-[0.9375rem] font-semibold tracking-[-0.02em]">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div className="mt-5 flex-1">{children}</div>
    </div>
  );
}
