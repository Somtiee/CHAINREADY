import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  CircleCheck,
  Droplets,
  Gauge,
  Globe2,
  Radio,
} from "lucide-react";
import { SectionHeading } from "@/components/marketing/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QIE_NETWORK_LIST } from "@/lib/qie";

const INTEGRATION_POINTS = [
  {
    icon: Blocks,
    title: "First-class networks",
    description: "Mainnet 1990 and testnet 1983 are built into the app, wallet flow, and docs.",
  },
  {
    icon: Radio,
    title: "Live RPC checks",
    description: "The network page reads chain ID, block height, and gas price from public QIE RPCs.",
  },
  {
    icon: Droplets,
    title: "Testnet first",
    description: "Every scan is labeled with its target network. Start on 1983 with free faucet QIE.",
  },
];

export function QieSection() {
  return (
    <section id="qie" className="section-pad border-t border-border bg-surface/25">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="QIE integration"
              title="QIE-native, not chain-agnostic in disguise."
              description="The readiness workflow is scoped to QIE from the first screen: network selection, explorer links, RPC health, and deployment notes all point at the same chain."
            />

            <div className="mt-8 space-y-4">
              {INTEGRATION_POINTS.map((point) => (
                <div key={point.title} className="flex items-start gap-3.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-brand-strong [&_svg]:size-4 dark:text-brand">
                    <point.icon aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-medium">{point.title}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      {point.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild>
                <Link href="/network">
                  <Gauge className="size-4" aria-hidden="true" />
                  Check network health
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <a
                  href="https://www.qie.digital/developers"
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  QIE developer portal
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {QIE_NETWORK_LIST.map((network) => (
              <div
                key={network.id}
                className="rounded-2xl border border-border bg-card p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-brand-strong dark:text-brand">
                      {network.testnet ? (
                        <Droplets className="size-4" aria-hidden="true" />
                      ) : (
                        <Globe2 className="size-4" aria-hidden="true" />
                      )}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold tracking-[-0.02em]">
                        {network.name}
                      </h3>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        chain ID {network.chainId} · {network.chainIdHex}
                      </p>
                    </div>
                  </div>
                  <Badge variant={network.testnet ? "brand" : "outline"}>
                    {network.testnet ? "Start here" : "Production"}
                  </Badge>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {network.description}
                </p>

                <dl className="mt-4 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
                  <div className="bg-background/80 px-3 py-2.5">
                    <dt className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
                      RPC
                    </dt>
                    <dd className="mt-1 truncate font-mono text-[11px] text-foreground/80">
                      {network.rpcUrl.replace("https://", "")}
                    </dd>
                  </div>
                  <div className="bg-background/80 px-3 py-2.5">
                    <dt className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
                      Explorer
                    </dt>
                    <dd className="mt-1 truncate font-mono text-[11px] text-foreground/80">
                      {network.explorerUrl.replace("https://", "")}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                  <a
                    href={network.explorerUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
                  >
                    Open explorer
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                  {network.faucetUrl ? (
                    <a
                      href={network.faucetUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
                    >
                      Get testnet QIE
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <CircleCheck className="size-3" aria-hidden="true" />
                      Real-value network
                    </span>
                  )}
                  <Link
                    href={`/scan?network=${network.id}`}
                    className="ml-auto inline-flex items-center gap-1 font-medium text-brand-strong underline-offset-4 hover:underline dark:text-brand"
                  >
                    Scan for {network.shortName}
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}

            <div className="rounded-xl border border-border bg-background/60 px-4 py-3 text-[11px] leading-relaxed text-muted-foreground">
              Network details are sourced from the official QIE documentation. Chain health
              is checked live; deployment execution is not part of Phase 1.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
