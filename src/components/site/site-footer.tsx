import Link from "next/link";
import { ArrowUpRight, Radio } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { SITE } from "@/lib/site";

const FOOTER_COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "Readiness scan", href: "/scan" },
      { label: "Verify a report", href: "/verify" },
      { label: "Compare projects", href: "/compare" },
      { label: "Explore QIE", href: "/explore" },
      { label: "Network health", href: "/network" },
      { label: "Workspace", href: "/app" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Documentation", href: "/docs" },
      { label: "Readiness rules", href: "/docs#readiness-rules" },
      { label: "QIE networks", href: "/docs#qie-networks" },
      { label: "Report integrity", href: "/docs#report-integrity" },
      { label: "QIE developer docs", href: SITE.docsUrl, external: true },
      { label: "QIE developer portal", href: SITE.qieDevelopersUrl, external: true },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "Support ChainReady", href: "/support" },
      { label: "Security", href: "/security" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Hackathon 3.0", href: SITE.hackathonUrl, external: true },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[oklch(0.105_0.009_138)] text-[oklch(0.94_0.01_120)]">
      <div className="container-page py-14 sm:py-16">
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="technical-label text-brand">ChainReady / QIE deployment control room</p>
            <p className="mt-3 max-w-2xl text-3xl leading-tight font-semibold tracking-[-0.045em] sm:text-4xl">
              Evidence before execution.
            </p>
          </div>
          <Link href="/scan" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
            Run a Free Scan <ArrowUpRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-10 lg:grid-cols-[1.35fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Logo wordmarkClassName="text-white" />
            <p className="mt-4 text-sm leading-relaxed text-white/55">
              The QIE-native preflight layer. Scan Solidity, surface launch risk, and
              seal tamper-evident readiness reports.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Badge variant="outline">Developer preview</Badge>
              <Badge variant="brand">
                <span className="size-1.5 rounded-full bg-brand-strong dark:bg-brand" />
                Local-first
              </Badge>
            </div>
            <Link
              href="/network"
              className="mt-5 inline-flex items-center gap-2 text-xs text-white/55 transition-colors hover:text-white"
            >
              <Radio className="size-3.5" aria-hidden="true" />
              Check live QIE network health
            </Link>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className="font-mono text-[10px] font-medium tracking-[0.16em] text-white/40 uppercase">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-sm text-white/55 transition-colors hover:text-white"
                      >
                        {link.label}
                        <ArrowUpRight className="size-3 opacity-50" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-sm text-white/55 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 ChainReady. Built for QIE Hackathon 3.0.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>Independent project. Not affiliated with QIE.</span>
            <Link href="/security" className="hover:text-white">
              Security
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
