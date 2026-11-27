import Link from "next/link";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  Code2,
  Fingerprint,
  GitCompareArrows,
  ScanLine,
  Terminal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const FINDINGS = [
  { label: "Network identity", detail: "QIE Testnet · 1983", status: "PASS" },
  { label: "Runtime bytecode", detail: "6,096 bytes · hash recorded", status: "PASS" },
  { label: "Source verification", detail: "Partial explorer verification", status: "WARN" },
  { label: "Privilege surface", detail: "AccessControl functions detected", status: "WARN" },
] as const;

export function ControlRoomShowcase() {
  return (
    <section id="control-room" className="section-pad border-b border-border bg-surface/35">
      <div className="container-page">
        <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-end">
          <div>
            <p className="eyebrow">Live product surface</p>
            <h2 className="mt-4 max-w-xl text-balance text-4xl leading-[0.98] font-semibold tracking-[-0.055em] sm:text-5xl">
              One control room.
              <span className="block text-muted-foreground">Every release signal.</span>
            </h2>
          </div>
          <div className="editorial-rule pt-5 lg:ml-auto lg:max-w-xl">
            <p className="text-pretty text-base leading-relaxed text-muted-foreground">
              ChainReady connects source analysis, deployed-contract evidence, repository
              metadata, report integrity, and release drift without turning unavailable data
              into a green check.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild size="sm">
                <Link href="/scan">
                  <ScanLine className="size-3.5" />
                  Open scanner
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/docs">Read the evidence model</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="control-panel overflow-hidden rounded-2xl">
            <ControlBar label="READINESS / LIVE PREVIEW" status="Sample data" />
            <div className="grid lg:grid-cols-[0.78fr_1.22fr]">
              <div className="border-b border-border p-5 sm:p-6 lg:border-r lg:border-b-0">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="technical-label text-muted-foreground">Release candidate</p>
                    <h3 className="mt-2 text-xl font-semibold tracking-[-0.035em]">
                      TreasuryRouter.sol
                    </h3>
                  </div>
                  <Badge variant="warning">Review</Badge>
                </div>
                <div className="mt-7 flex items-end gap-4">
                  <span className="text-7xl leading-none font-semibold tracking-[-0.08em]">82</span>
                  <div className="pb-1">
                    <p className="technical-label text-warning">Release score</p>
                    <p className="mt-1 text-xs text-muted-foreground">Evidence coverage 91%</p>
                  </div>
                </div>
                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-[82%] rounded-full bg-brand-strong dark:bg-brand" />
                </div>
                <dl className="mt-6 grid grid-cols-3 gap-2 text-center">
                  <Metric value="11" label="Pass" tone="text-success" />
                  <Metric value="2" label="Warn" tone="text-warning" />
                  <Metric value="1" label="Unknown" tone="text-muted-foreground" />
                </dl>
              </div>
              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="technical-label text-muted-foreground">Evidence stream</p>
                  <span className="flex items-center gap-1.5 font-mono text-[9px] text-success">
                    <span className="status-pulse size-1.5 rounded-full bg-success" /> RPC ONLINE
                  </span>
                </div>
                <div className="mt-4 divide-y divide-border border-y border-border">
                  {FINDINGS.map((finding, index) => (
                    <div key={finding.label} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 py-3.5">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{finding.label}</p>
                        <p className="truncate text-xs text-muted-foreground">{finding.detail}</p>
                      </div>
                      <Badge variant={finding.status === "PASS" ? "success" : "warning"}>
                        {finding.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <PassportCard />
            <DriftCard />
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="terminal-surface overflow-hidden rounded-2xl border border-white/10">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2 text-white/70">
                <Terminal className="size-4 text-brand" />
                <span className="technical-label">chainready / ci</span>
              </div>
              <Badge className="border-white/10 bg-white/5 text-white/70">No private keys</Badge>
            </div>
            <div className="overflow-x-auto p-5 font-mono text-xs leading-7 sm:p-6 sm:text-sm">
              <p><span className="text-brand">$</span> chainready ci --config chainready.config.json</p>
              <p className="text-white/45">Collecting QIE deployment evidence...</p>
              <p><span className="text-success">✓</span> chainId = 1990</p>
              <p><span className="text-success">✓</span> runtime bytecode hash recorded</p>
              <p><span className="text-warning">!</span> source verification = partial</p>
              <p><span className="text-success">✓</span> policy outcome = review</p>
              <p className="mt-3 text-white/50">Report written to ./chainready-report.json</p>
            </div>
          </div>
          <div className="control-panel rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Code2 className="size-4 text-brand-strong dark:text-brand" />
              <p className="technical-label text-muted-foreground">Developer workflow</p>
            </div>
            <h3 className="mt-5 text-2xl font-semibold tracking-[-0.04em]">
              The same evidence in browser, terminal, and CI.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Deterministic reports and exit codes make readiness review portable without
              executing repository code or putting transaction keys in automation.
            </p>
            <Link
              href="/docs#roadmap"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
            >
              Open developer reference <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        <p className="mt-5 text-center text-[11px] leading-relaxed text-muted-foreground">
          Illustrative product data, clearly labeled. ChainReady is deployment guidance—not a
          security audit or guarantee of contract safety.
        </p>
      </div>
    </section>
  );
}

function ControlBar({ label, status }: { label: string; status: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border bg-surface/60 px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full bg-destructive/60" />
          <span className="size-2 rounded-full bg-warning/70" />
          <span className="size-2 rounded-full bg-brand-strong/70" />
        </span>
        <span className="technical-label text-muted-foreground">{label}</span>
      </div>
      <Badge variant="outline">{status}</Badge>
    </div>
  );
}

function Metric({ value, label, tone }: { value: string; label: string; tone: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface/55 px-2 py-3">
      <dd className={`text-xl font-semibold ${tone}`}>{value}</dd>
      <dt className="mt-0.5 font-mono text-[9px] text-muted-foreground uppercase">{label}</dt>
    </div>
  );
}

function PassportCard() {
  return (
    <div className="control-panel rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <span className="flex size-9 items-center justify-center rounded-lg bg-brand/12 text-brand-strong dark:text-brand">
          <Fingerprint className="size-4" />
        </span>
        <Badge variant="success"><CircleCheck className="size-3" /> Hash match</Badge>
      </div>
      <p className="mt-5 technical-label text-muted-foreground">Release Passport</p>
      <h3 className="mt-2 text-lg font-semibold tracking-[-0.03em]">Integrity you can recheck.</h3>
      <div className="mt-4 rounded-lg border border-border bg-surface/60 p-3 font-mono text-[10px] text-muted-foreground">
        0x86c3675b798f...a649510
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        A matching commitment proves report integrity—not that every finding is correct.
      </p>
    </div>
  );
}

function DriftCard() {
  return (
    <div className="control-panel rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <span className="flex size-9 items-center justify-center rounded-lg bg-warning/10 text-warning">
          <GitCompareArrows className="size-4" />
        </span>
        <Badge variant="warning"><CircleAlert className="size-3" /> 1 change</Badge>
      </div>
      <p className="mt-5 technical-label text-muted-foreground">DriftGuard</p>
      <h3 className="mt-2 text-lg font-semibold tracking-[-0.03em]">Know what moved.</h3>
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs">
        <State label="Previous" value="0x71b9…a20e" />
        <ArrowRight className="size-3.5 text-warning" />
        <State label="Current" value="0x98c4…f210" />
      </div>
    </div>
  );
}

function State({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-surface/60 p-2.5">
      <p className="font-mono text-[8px] text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 truncate font-mono text-[10px]">{value}</p>
    </div>
  );
}
