import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  CircleCheck,
  Command,
  Fingerprint,
  HardDrive,
  LockKeyhole,
  Radio,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import { DemoNotice } from "@/components/common/notices";
import { ProductPreview } from "@/components/marketing/product-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const META = [
  { icon: LockKeyhole, label: "Source stays local" },
  { icon: CircleCheck, label: "No signup" },
  { icon: ShieldCheck, label: "QIE 1990 + 1983" },
];

const CAPABILITIES = [
  {
    icon: ScanLine,
    title: "Static readiness engine",
    description: "20+ source signals across security, access, deployment, and code quality.",
  },
  {
    icon: Fingerprint,
    title: "Tamper-evident reports",
    description: "SHA-256 fingerprints over a canonical report you can verify offline.",
  },
  {
    icon: Radio,
    title: "QIE network health",
    description: "Live RPC checks for chain ID, block height, and gas price.",
  },
  {
    icon: HardDrive,
    title: "Local-first workspace",
    description: "Projects and scan history in your browser. No account required.",
  },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black_20%,transparent_92%)]" />
      <div className="pointer-events-none absolute top-[-22rem] left-[18%] h-[46rem] w-[54rem] rounded-full bg-brand/12 blur-[130px]" />

      <div className="container-page relative pt-10 pb-10 sm:pt-14 sm:pb-14 lg:pt-16 lg:pb-16">
        <div className="mb-8 flex items-center justify-between border-y border-border py-2.5 text-[10px] text-muted-foreground">
          <span className="technical-label flex items-center gap-2">
            <span className="status-pulse size-1.5 rounded-full bg-brand-strong dark:bg-brand" />
            Deployment control room
          </span>
          <span className="hidden font-mono sm:block">QIE / MAINNET 1990 / TESTNET 1983</span>
          <span className="font-mono">READ-ONLY BY DEFAULT</span>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 xl:gap-16">
          <div className="max-w-xl">
            <Link
              href="/docs#roadmap"
              className="group inline-flex items-center gap-2 rounded-full border border-border bg-card/70 py-1.5 pr-3 pl-1.5 text-xs text-muted-foreground shadow-sm transition-colors hover:border-foreground/20 hover:text-foreground"
            >
              <Badge variant="brand" className="normal-case tracking-normal">
                ChainReady 0.1
              </Badge>
              Evidence before execution
              <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <h1 className="mt-6 text-balance text-[clamp(3rem,6vw,5.3rem)] leading-[0.92] font-semibold tracking-[-0.067em]">
              Control the last mile
              <span className="mt-2 block text-gradient">before mainnet.</span>
            </h1>

            <p className="mt-6 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              Scan the source. Read the chain. Compare the release. ChainReady turns
              scattered deployment evidence into one reviewable QIE readiness report.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="/scan">
                  Run a Free Scan
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="#control-room">
                  Explore ChainReady
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
              {META.map((item) => (
                <li
                  key={item.label}
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                >
                  <item.icon className="size-3.5 text-brand-strong dark:text-brand" aria-hidden="true" />
                  {item.label}
                </li>
              ))}
            </ul>

            <p className="mt-5 max-w-md text-[11px] leading-relaxed text-muted-foreground/80">
              Static and public-chain evidence are readiness signals, not a security audit
              or a guarantee that a deployment is safe.
            </p>
          </div>

          <div className="relative lg:pl-2">
            <ProductPreview />
            <DemoNotice className="mt-6" />
          </div>
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {CAPABILITIES.map((capability) => (
            <div key={capability.title} className="group bg-background/95 p-5 transition-colors hover:bg-card">
              <capability.icon
                className="size-4 text-brand-strong dark:text-brand"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-sm font-medium tracking-[-0.01em]">
                {capability.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {capability.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
          <span className="inline-flex items-center gap-2"><Command className="size-3" /> Web / CLI / CI</span>
          <span className="inline-flex items-center gap-2"><Blocks className="size-3" /> QIE-native evidence</span>
          <span>No wallet required to scan</span>
        </div>
      </div>
    </section>
  );
}
