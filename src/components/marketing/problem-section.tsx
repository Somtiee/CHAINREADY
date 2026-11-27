import Link from "next/link";
import { ArrowRight, FileWarning, Network, ScanSearch } from "lucide-react";
import { SectionHeading } from "@/components/marketing/section-heading";

const PROBLEMS = [
  {
    icon: ScanSearch,
    title: "Green tests still miss launch risk",
    description:
      "A passing suite rarely flags tx.origin, an unprotected admin setter, or a debug import left in the production build.",
    label: "01 · Blind spots",
  },
  {
    icon: FileWarning,
    title: "Evidence lives in screenshots",
    description:
      "Checklists get lost between chat threads, docs, and deploy day. Nobody can tell whether the reviewed file is the file that shipped.",
    label: "02 · Scattered proof",
  },
  {
    icon: Network,
    title: "Chain details drift",
    description:
      "Wrong chain ID, a stale RPC, or a testnet deployment mistaken for mainnet turns a routine release into an incident.",
    label: "03 · Last-mile mistakes",
  },
];

export function ProblemSection() {
  return (
    <section className="section-pad">
      <div className="container-page grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <SectionHeading
            eyebrow="The last mile"
            title="Your tests pass. That doesn't mean you're ready to ship."
            description="Deployment risk hides in the gap between a green test run and a production transaction. ChainReady makes that gap visible, reviewable, and tamper-evident."
          />
          <Link
            href="/scan"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            See a real scan
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {PROBLEMS.map((problem) => (
            <div key={problem.title} className="flex gap-5 py-6 first:pt-5 last:pb-5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground [&_svg]:size-4">
                <problem.icon aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                  {problem.label}
                </p>
                <h3 className="mt-1.5 text-base font-medium tracking-[-0.02em]">
                  {problem.title}
                </h3>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  {problem.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
