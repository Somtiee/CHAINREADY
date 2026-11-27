import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Braces,
  Code2,
  Compass,
  Droplets,
  FlaskConical,
  Globe2,
  Layers,
  ScanSearch,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { ExploreAddressLookup } from "@/components/explore/address-lookup";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QIE_NETWORK_LIST } from "@/lib/qie";
import { SITE } from "@/lib/site";
import { PassportDirectory } from "@/components/passport/passport-directory";

export const metadata: Metadata = {
  title: "Explore QIE",
  description:
    "Open QIE addresses in the official explorer and find the official QIE networks, faucets, docs, and developer resources.",
};

const RESOURCES = [
  {
    title: "QIE documentation",
    description: "Official network reference, tooling guides, and RPC details.",
    href: SITE.docsUrl,
    icon: BookOpen,
  },
  {
    title: "QIE developer portal",
    description: "Programs, ecosystem resources, and builder entry points.",
    href: SITE.qieDevelopersUrl,
    icon: Code2,
  },
  {
    title: "Testnet faucet",
    description: "Request free testnet QIE before deploying to 1983.",
    href: QIE_NETWORK_LIST[1].faucetUrl ?? SITE.qieUrl,
    icon: Droplets,
  },
  {
    title: "QIE website",
    description: "The official QIE network homepage and ecosystem overview.",
    href: SITE.qieUrl,
    icon: Globe2,
  },
  {
    title: "Mainnet explorer",
    description: "Inspect QIE mainnet transactions, blocks, and addresses.",
    href: QIE_NETWORK_LIST[0].explorerUrl,
    icon: ScanSearch,
  },
  {
    title: "Testnet explorer",
    description: "Inspect testnet activity before you ship to production.",
    href: QIE_NETWORK_LIST[1].explorerUrl,
    icon: FlaskConical,
  },
  {
    title: "QIE Hackathon 3.0",
    description: "The hackathon context for ChainReady.",
    href: SITE.hackathonUrl,
    icon: Trophy,
  },
  {
    title: "QIE on GitHub",
    description: "Official QIE organization repositories and examples.",
    href: SITE.githubUrl,
    icon: Braces,
  },
];

const ONCHAIN_FEATURES = [
  {
    icon: ScanSearch,
    title: "Bytecode and hash",
    description:
      "Read runtime bytecode over QIE RPC, compute its keccak256 hash, and compare it with the explorer when available.",
  },
  {
    icon: ShieldCheck,
    title: "Explorer verification",
    description:
      "Read source-verification status, compiler metadata, and the published ABI from the QIE explorer.",
  },
  {
    icon: Layers,
    title: "Proxy detection",
    description:
      "Read EIP-1967 implementation, beacon, and admin slots plus explorer proxy metadata.",
  },
  {
    icon: Compass,
    title: "Owner and roles",
    description:
      "Call standard owner/admin getters and inspect the ABI for privileged functions without state changes.",
  },
];

export default function ExplorePage() {
  return (
    <>
      <PageHeader
        eyebrow="Explore"
        title="Explore the QIE ecosystem."
        description="Open any QIE address in the official explorer, run a read-only on-chain readiness scan, and find the networks, faucets, docs, and developer resources that ChainReady is built around."
        actions={
          <>
            <Badge variant="outline">Phase 2 tools</Badge>
            <Button asChild variant="outline">
              <Link href="/docs#qie-networks">
                <BookOpen className="size-4" aria-hidden="true" />
                Network docs
              </Link>
            </Button>
          </>
        }
      />

      <div className="container-page py-8 sm:py-10 lg:py-12">
        <PassportDirectory />
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="border-b border-border bg-surface/40 py-3.5">
              <CardTitle className="flex items-center gap-2 text-sm">
                <ScanSearch className="size-4 text-brand-strong dark:text-brand" aria-hidden="true" />
                Open an address
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              <ExploreAddressLookup />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border bg-surface/40 py-3.5">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Globe2 className="size-4 text-brand-strong dark:text-brand" aria-hidden="true" />
                QIE networks
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-5">
              {QIE_NETWORK_LIST.map((network) => (
                <div
                  key={network.id}
                  className="rounded-xl border border-border bg-surface/40 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`size-1.5 rounded-full ${network.testnet ? "bg-warning" : "bg-brand-strong"}`}
                        aria-hidden="true"
                      />
                      <p className="text-sm font-medium">{network.name}</p>
                      <Badge variant="outline">{network.chainId}</Badge>
                    </div>
                    <a
                      href={network.explorerUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-xs font-medium underline-offset-4 hover:underline"
                    >
                      Explorer
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </a>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {network.description}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]">
                    <span className="font-mono text-muted-foreground">{network.rpcUrl.replace("https://", "")}</span>
                    {network.faucetUrl ? (
                      <a
                        href={network.faucetUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
                      >
                        Faucet
                        <ArrowUpRight className="size-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              ))}
              <Button asChild variant="ghost" size="sm" className="h-auto px-0">
                <Link href="/network">
                  Check live RPC health
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <section className="mt-10" aria-labelledby="resources-heading">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Resources</p>
              <h2 id="resources-heading" className="mt-2 text-2xl font-semibold tracking-[-0.035em]">
                Official QIE links
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                External links open in a new tab. ChainReady is an independent project.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {RESOURCES.map((resource) => (
              <a
                key={resource.title}
                href={resource.href}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex flex-col rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/20"
              >
                <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground [&_svg]:size-3.5 group-hover:text-brand-strong dark:group-hover:text-brand">
                  <resource.icon aria-hidden="true" />
                </span>
                <span className="mt-3 flex items-center gap-1 text-sm font-medium">
                  {resource.title}
                  <ArrowUpRight
                    className="size-3 text-muted-foreground/50"
                    aria-hidden="true"
                  />
                </span>
                <span className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  {resource.description}
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="mt-10" aria-labelledby="onchain-heading">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Phase 2</p>
              <h2 id="onchain-heading" className="mt-2 text-2xl font-semibold tracking-[-0.035em]">
                Read-only on-chain reconnaissance
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Deployed-contract checks read public QIE data and stay separate from the
                static source scanner. Unavailable data is reported as Unknown, never as a
                pass.
              </p>
            </div>
            <Badge variant="success">Shipped · Phase 2</Badge>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ONCHAIN_FEATURES.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-border bg-card p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground [&_svg]:size-3.5">
                    <item.icon aria-hidden="true" />
                  </span>
                  <Badge variant="outline">Live</Badge>
                </div>
                <h3 className="mt-3 text-sm font-semibold tracking-[-0.01em]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            <span className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              On-chain scans are read-only reconnaissance, not audits. Phase 3 accounts and
              Release Passport verification is available only when a verified registry address is configured.
            </span>
            <Button asChild size="sm" className="ml-auto">
              <Link href="/scan?mode=onchain">Scan a contract</Link>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
