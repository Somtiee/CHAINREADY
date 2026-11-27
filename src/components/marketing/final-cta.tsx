import Link from "next/link";
import { ArrowRight, Fingerprint, ScanLine, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="section-pad border-t border-border">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface/60 px-6 py-14 sm:px-10 lg:px-16 lg:py-20">
          <div className="grid-bg radial-fade pointer-events-none absolute inset-0 opacity-70" />
          <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-brand/15 blur-[100px]" />
          <div className="pointer-events-none absolute -right-20 -bottom-24 size-72 rounded-full bg-brand/8 blur-[80px]" />

          <div className="relative mx-auto max-w-2xl text-center">
            <div className="mx-auto flex size-11 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand-strong dark:text-brand">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </div>
            <h2 className="mt-6 text-balance text-3xl font-semibold tracking-[-0.045em] sm:text-4xl lg:text-[3rem] lg:leading-[1.05]">
              Before the next deploy,
              <span className="block text-gradient">prove it is ready.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground">
              Paste a contract, read the signals, and leave with a sealed report. No
              account, no upload, no guesswork about what changed.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/scan">
                  <ScanLine className="size-4" aria-hidden="true" />
                  Run a free scan
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/verify">
                  <Fingerprint className="size-4" aria-hidden="true" />
                  Verify a report
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <p className="mt-6 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
              QIE Mainnet 1990 · QIE Testnet 1983
            </p>
            <p className="mx-auto mt-2 max-w-md text-[11px] leading-relaxed text-muted-foreground/80">
              Phase 1 is a static source review, not a security audit. Reports prove
              internal consistency, not deployment safety.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
