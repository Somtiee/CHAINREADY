import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CircleCheck,
  Code2,
  Fingerprint,
  HardDrive,
  LockKeyhole,
  Radio,
  ScanLine,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { CodeBlock } from "@/components/common/code-block";
import { PageHeader } from "@/components/common/page-header";
import { SeverityBadge } from "@/components/common/badges";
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
import { QIE_NETWORKS } from "@/lib/qie";
import {
  CHECK_CATEGORIES,
  type CheckCategory,
  type Severity,
} from "@/lib/readiness/types";

export const metadata: Metadata = {
  title: "Documentation",
    description:
    "ChainReady Phase 2 documentation: quickstart, source rules, on-chain readiness checks, scoring, report integrity, QIE network configuration, local workspace, API, and roadmap.",
};

const HARDHAT_CONFIG = `import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-chai-matchers";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 200 } },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./.hardhat/cache",
    artifacts: "./.hardhat/artifacts",
  },
};

export default config;`;

const STATUS_RESPONSE = `{
  "checkedAt": "2026-11-23T12:00:00.000Z",
  "networks": [
    {
      "id": "mainnet",
      "name": "QIE Mainnet",
      "expectedChainId": 1990,
      "observedChainId": 1990,
      "chainIdMatches": true,
      "blockNumber": 1234567,
      "gasPriceGwei": 1.25,
      "latencyMs": 184,
      "status": "operational",
      "rpcUrl": "https://rpc1mainnet.qie.digital",
      "activeRpcUrl": "https://rpc2mainnet.qie.digital",
      "attemptedRpcs": [
        {
          "url": "https://rpc1mainnet.qie.digital",
          "ok": false,
          "chainId": null,
          "latencyMs": 4500,
          "error": "RPC did not respond within 5 seconds."
        },
        {
          "url": "https://rpc2mainnet.qie.digital",
          "ok": true,
          "chainId": 1990,
          "latencyMs": 812
        }
      ],
      "explorer": {
        "reachable": true,
        "url": "https://mainnet.qie.digital",
        "latencyMs": 320,
        "totalBlocks": 11971658,
        "totalTransactions": 551692
      }
    }
  ]
}`;

const CONTRACT_SCAN_RESPONSE = `{
  "kind": "onchain-readiness",
  "schemaVersion": "1.0",
  "network": "mainnet",
  "chainId": 1990,
  "address": "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5",
  "verdict": "review",
  "summary": {
    "pass": 4,
    "warn": 5,
    "fail": 0,
    "unknown": 0,
    "not-applicable": 3
  },
  "checks": [
    {
      "id": "verification",
      "status": "warn",
      "summary": "The contract is verified, but the explorer marks the verification as partial."
    }
  ],
  "requestBudget": { "used": 14, "limit": 20 },
  "disclaimer": "Read-only on-chain reconnaissance only..."
}`;

const DOC_NAV = [
  { id: "overview", label: "Overview" },
  { id: "quickstart", label: "Quickstart" },
  { id: "scoring", label: "Scoring" },
  { id: "readiness-rules", label: "Readiness rules" },
  { id: "onchain", label: "On-chain scan" },
  { id: "report-integrity", label: "Report integrity" },
  { id: "qie-networks", label: "QIE networks" },
  { id: "workspace", label: "Local workspace" },
  { id: "api", label: "API" },
  { id: "roadmap", label: "Roadmap" },
  { id: "limitations", label: "Limitations" },
];

const RULES: {
  title: string;
  category: CheckCategory;
  severity: Severity;
  signal: string;
}[] = [
  { title: "Embedded secrets", category: "security", severity: "critical", signal: "Private keys, mnemonics, or secret-looking assignments in source." },
  { title: "tx.origin authorization", category: "security", severity: "high", signal: "Authorization checks that rely on tx.origin." },
  { title: "Destructive opcode", category: "security", severity: "high", signal: "selfdestruct or suicide in reachable code." },
  { title: "Delegatecall surface", category: "security", severity: "high", signal: "delegatecall with a caller-controlled target." },
  { title: "External call reentrancy", category: "security", severity: "high", signal: "Value-bearing external calls before state updates without a guard." },
  { title: "Low-level call handling", category: "security", severity: "medium", signal: "call/send return values that are not checked." },
  { title: "Inline assembly", category: "security", severity: "medium", signal: "assembly blocks that bypass Solidity safety checks." },
  { title: "Signature recovery checks", category: "security", severity: "medium", signal: "ecrecover usage without zero-address or malleability handling." },
  { title: "On-chain randomness", category: "security", severity: "high", signal: "blockhash, prevrandao, or timestamp used as randomness." },
  { title: "Timestamp-dependent logic", category: "security", severity: "low", signal: "block.timestamp in comparisons that affect value or access." },
  { title: "Gas-limited transfers", category: "security", severity: "low", signal: "transfer or send used for native value movement." },
  { title: "Privileged function access", category: "access", severity: "high", signal: "Admin-like external functions without a recognizable access guard." },
  { title: "Administrative events", category: "code-quality", severity: "low", signal: "Privileged setters that emit no event." },
  { title: "SPDX license", category: "deployment", severity: "low", signal: "Missing SPDX license identifier." },
  { title: "Compiler pragma", category: "deployment", severity: "high", signal: "Missing or malformed Solidity pragma." },
  { title: "Floating pragma", category: "deployment", severity: "low", signal: "Floating or range pragma instead of a pinned compiler." },
  { title: "Modern compiler baseline", category: "deployment", severity: "medium", signal: "Compiler below the 0.8.x safety baseline." },
  { title: "Debug imports", category: "deployment", severity: "high", signal: "console.sol or other debug imports left in production source." },
  { title: "Initializer protection", category: "upgradeability", severity: "high", signal: "Initializer patterns without initializer protection." },
  { title: "Implementation lock", category: "upgradeability", severity: "medium", signal: "Upgradeable contract without _disableInitializers." },
  { title: "Unchecked arithmetic", category: "code-quality", severity: "info", signal: "unchecked blocks that may hide overflow assumptions." },
  { title: "Revert style", category: "code-quality", severity: "info", signal: "require strings where custom errors would be cheaper." },
  { title: "Hardcoded addresses", category: "code-quality", severity: "info", signal: "Literal addresses embedded in source." },
  { title: "Emergency stop", category: "code-quality", severity: "info", signal: "No pause or emergency stop mechanism detected." },
  { title: "Deployment initializer", category: "deployment", severity: "info", signal: "No constructor or initializer detected." },
  { title: "Open implementation notes", category: "code-quality", severity: "info", signal: "TODO, FIXME, or HACK comments left in source." },
];

const ROADMAP = [
  { phase: 1, title: "Foundation and static readiness", status: "shipped", detail: "Landing, source scanner, sealed reports, local workspace, verification, QIE network health, docs, Hardhat registry scaffold." },
  { phase: 2, title: "On-chain reconnaissance", status: "shipped", detail: "Read-only bytecode, verification, ABI, deployment, ERC-20, EIP-1967 proxy, owner, privileged-function, official-token, and RPC checks by address." },
  { phase: 3, title: "GitHub validation and release readiness", status: "shipped", detail: "Public repository evidence, six-category scoring, reusable reports, JSON export, print, and rescan." },
  { phase: 4, title: "Wallet authentication and dashboard", status: "shipped", detail: "QIE/EVM connection, expiring one-time signature authentication, optional Supabase projects, scan history, settings, and ownership isolation." },
  { phase: 5, title: "On-chain Release Passport", status: "shipped", detail: "RFC 8785 report hashing, publisher-scoped registry commitments, explicit publish/update/revoke transactions, and independent QIE verification. Deployment remains configuration-gated." },
  { phase: 6, title: "Public passport verification", status: "shipped", detail: "Portable passport identifiers, report-to-chain verification, opt-in public pages, genuine-publication directory, downloads, share links, and integrity-only badges. Hosting and registry access remain configuration-gated." },
  { phase: 7, title: "DriftGuard, CLI, and GitHub Actions", status: "shipped", detail: "Manual deployment evidence comparison, exportable JSON, read-only scan/verify/compare/ci commands, deterministic exit policies, and an example keyless workflow." },
  { phase: 8, title: "Policy gates", status: "planned", detail: "Approval workflows, deployment policies, and audit retention." },
  { phase: 9, title: "Ecosystem integrations", status: "planned", detail: "Wallet, explorer, and deployment-tool integrations across QIE." },
  { phase: 10, title: "Production hardening", status: "planned", detail: "Scale, observability, security review, and reliability work." },
];

export default function DocsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Documentation"
        title="Build, scan, seal, verify."
        description="Everything shipped in Phases 1 and 2: the readiness model, integrity checks, read-only on-chain reconnaissance, QIE network configuration, local storage behavior, and the boundary between what is live and what is planned."
        actions={
          <>
            <Badge variant="outline">Phase 2 docs</Badge>
            <Button asChild>
              <Link href="/scan">
                <ScanLine className="size-4" aria-hidden="true" />
                Run a scan
              </Link>
            </Button>
          </>
        }
      />

      <div className="container-page py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
          <aside className="hidden lg:block">
            <nav className="sticky top-24" aria-label="Documentation sections">
              <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                On this page
              </p>
              <ul className="mt-3 space-y-1">
                {DOC_NAV.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="block rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-5 rounded-lg border border-border bg-surface/40 p-3">
                <p className="text-[11px] font-medium">Status legend</p>
                <div className="mt-2 space-y-1.5 text-[11px] text-muted-foreground">
                  <p className="flex items-center gap-1.5">
                    <Badge variant="success">Live</Badge> shipped and usable
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Badge variant="outline">Preview</Badge> illustrative, not wired
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Badge variant="warning">Planned</Badge> future phase
                  </p>
                </div>
              </div>
            </nav>
          </aside>

          <div className="min-w-0 space-y-12">
            <DocSection
              id="overview"
              eyebrow="01 · Overview"
              title="What ChainReady is"
              description="A QIE-native preflight layer for Solidity source and deployed contracts. Source review becomes a scored, sealed, verifiable report; address scans read public chain data without a wallet."
            >
              <p className="doc-p">
                ChainReady Phase 1 is a client-side static analyzer with a local workspace.
                Paste a Solidity file, choose QIE Mainnet or Testnet, and receive a weighted
                readiness score, category breakdown, and line-level findings. The report is
                sealed with SHA-256 and can be verified later without the original source.
              </p>
              <p className="doc-p">
                Phase 2 adds a separate, read-only on-chain scan. Enter a deployed contract
                address to check runtime bytecode, explorer verification, ABI availability,
                deployment evidence, ERC-20 metadata, EIP-1967 proxy slots, owner authority,
                official token metadata, and RPC health. On-chain scans do not produce a
                numeric safety score and never mix with source-report results.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    icon: ScanLine,
                    title: "Static review",
                    body: "26 source rules across security, access, deployment, upgradeability, and code quality.",
                  },
                  {
                    icon: Fingerprint,
                    title: "Sealed evidence",
                    body: "Canonical SHA-256 fingerprint over the report and a separate source hash.",
                  },
                  {
                    icon: HardDrive,
                    title: "Local workspace",
                    body: "Local projects remain in localStorage. Configured Phase 4 adds optional wallet-owned Supabase projects and saved release reports.",
                  },
                  {
                    icon: Radio,
                    title: "On-chain scan",
                    body: "Read-only bytecode, verification, proxy, owner, and token checks by address.",
                  },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl border border-border bg-card p-4">
                    <item.icon
                      className="size-4 text-brand-strong dark:text-brand"
                      aria-hidden="true"
                    />
                    <h3 className="mt-2.5 text-sm font-semibold">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
              <DocCallout tone="warning" title="Not a security audit">
                The analyzer is heuristic and does not compile, execute, or symbolically
                evaluate contracts. A high score is not permission to skip tests or human
                review.
              </DocCallout>
            </DocSection>

            <DocSection
              id="quickstart"
              eyebrow="02 · Quickstart"
              title="From source to sealed report"
              description="No install, account, or wallet is required for a scan."
            >
              <ol className="space-y-3">
                {[
                  {
                    title: "Open the scanner",
                    body: "Go to /scan, paste Solidity, or open a .sol file. Use the sample contract if you want to see the workflow first.",
                  },
                  {
                    title: "Choose the target network",
                    body: "Select QIE Mainnet (1990) or QIE Testnet (1983). The choice is recorded in the report but does not deploy anything.",
                  },
                  {
                    title: "Analyze",
                    body: "The browser evaluates the source, computes the score, and builds the report. Comments are stripped before matching.",
                  },
                  {
                    title: "Review findings",
                    body: "Filter by needs review, all, passed, or notes. Each finding includes severity, status, evidence, and a next step.",
                  },
                  {
                    title: "Seal and save",
                    body: "Download the JSON or save it to a local project. The report hash is computed over the canonical report.",
                  },
                  {
                    title: "Verify later",
                    body: "Use /verify or “Verify this report” to recompute the fingerprint and score from the file.",
                  },
                ].map((step, index) => (
                  <li
                    key={step.title}
                    className="flex gap-4 rounded-xl border border-border bg-card p-4"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface font-mono text-[10px] text-brand-strong dark:text-brand">
                      0{index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{step.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {step.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </DocSection>

            <DocSection
              id="scoring"
              eyebrow="03 · Scoring"
              title="How the readiness score is computed"
              description="A weighted category score with explicit caps for high-impact signals."
            >
              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Weight</TableHead>
                      <TableHead className="hidden sm:table-cell">What it covers</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(CHECK_CATEGORIES).map(([id, meta]) => (
                      <TableRow key={id}>
                        <TableCell className="text-sm font-medium">{meta.label}</TableCell>
                        <TableCell className="text-right font-mono text-xs">
                          {meta.weight}%
                        </TableCell>
                        <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                          {meta.description}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-sm font-medium">Per-check scoring</p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                    <li>Pass = full check weight.</li>
                    <li>Warn = half check weight.</li>
                    <li>Fail = zero.</li>
                    <li>Info checks are excluded from category scores.</li>
                    <li>Categories with no applicable checks are N/A and excluded.</li>
                  </ul>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-sm font-medium">Score caps</p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                    <li>Any non-passing critical check caps the score at 39.</li>
                    <li>Any failing high-severity check caps the score at 64.</li>
                    <li>The cap is applied after the weighted score.</li>
                  </ul>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Score</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead className="hidden sm:table-cell">Meaning</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { range: "85–100", grade: "Low risk", meaning: "No high-severity static signals. Human review still required." },
                      { range: "70–84", grade: "Review", meaning: "Some signals need attention before production." },
                      { range: "50–69", grade: "At risk", meaning: "High-impact static signals found. Resolve before deploying." },
                      { range: "0–49", grade: "Blocked", meaning: "Critical static signals found. Do not deploy as-is." },
                    ].map((row) => (
                      <TableRow key={row.range}>
                        <TableCell className="font-mono text-xs">{row.range}</TableCell>
                        <TableCell className="text-sm font-medium">{row.grade}</TableCell>
                        <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                          {row.meaning}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </DocSection>

            <DocSection
              id="readiness-rules"
              eyebrow="04 · Readiness rules"
              title="The 26 Phase 1 checks"
              description="Rules are heuristic. Comments are stripped first, but string literals and formatting can still affect matches."
            >
              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Check</TableHead>
                      <TableHead className="hidden md:table-cell">Category</TableHead>
                      <TableHead>Severity</TableHead>
                      <TableHead className="hidden lg:table-cell">Signal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {RULES.map((rule) => (
                      <TableRow key={rule.title}>
                        <TableCell className="text-sm font-medium">{rule.title}</TableCell>
                        <TableCell className="hidden text-xs text-muted-foreground md:table-cell">
                          {CHECK_CATEGORIES[rule.category].label}
                        </TableCell>
                        <TableCell>
                          <SeverityBadge severity={rule.severity} />
                        </TableCell>
                        <TableCell className="hidden max-w-md text-xs leading-relaxed text-muted-foreground lg:table-cell">
                          {rule.signal}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Rules can be skipped when they do not apply to a source. The report always
                lists the checks that were actually evaluated.
              </p>
            </DocSection>

            <DocSection
              id="onchain"
              eyebrow="05 · On-chain scan"
              title="Read-only checks by contract address"
              description="Twelve checks run against public QIE RPC and explorer data. Unavailable evidence is Unknown, never a pass."
            >
              <p className="doc-p">
                The on-chain scan is separate from the source analyzer. It sends only the
                selected network and the public contract address to ChainReady&apos;s server,
                which reads QIE RPC and the official Blockscout API. It never asks for a
                wallet, signature, or transaction.
              </p>
              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Check</TableHead>
                      <TableHead className="hidden sm:table-cell">Evidence</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      ["Address", "Valid, non-zero EVM address before any network call."],
                      ["Network", "eth_chainId matches the selected QIE chain."],
                      ["Bytecode", "eth_getCode returns deployed runtime bytecode."],
                      ["Bytecode hash", "keccak256 of runtime bytecode, compared with the explorer when available."],
                      ["Verification", "Explorer source-verification status and compiler metadata."],
                      ["ABI", "Published ABI availability and callable function count."],
                      ["Deployment", "Creation transaction, block, deployer, and created-contract link."],
                      ["ERC-20", "name(), symbol(), decimals(), and totalSupply() reads plus explorer metadata."],
                      ["Proxy", "EIP-1967 implementation, beacon, and admin slots plus explorer proxy metadata."],
                      ["Privileged functions", "Owner/admin getters and ABI functions such as mint, pause, or upgrade."],
                      ["Official token", "QUSDC and WQIE mainnet address and metadata matching."],
                      ["RPC", "Fallback probing, latest block, gas price, and endpoint evidence."],
                    ].map(([title, evidence]) => (
                      <TableRow key={title}>
                        <TableCell className="text-sm font-medium">{title}</TableCell>
                        <TableCell className="text-xs leading-relaxed text-muted-foreground">
                          {evidence}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["Pass", "The check completed and the expected condition was observed."],
                  ["Warn", "The check completed but needs a human decision."],
                  ["Fail", "The check completed and a required condition was not met."],
                  ["Unknown", "Data was unavailable or incomplete. Never treated as a pass."],
                  ["Not applicable", "The check does not apply, for example ERC-20 metadata on an EOA."],
                ].map(([status, meaning]) => (
                  <div
                    key={status}
                    className="rounded-xl border border-border bg-card p-3.5"
                  >
                    <p className="text-sm font-medium">{status}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {meaning}
                    </p>
                  </div>
                ))}
              </div>
              <DocCallout tone="warning" title="No numeric safety score">
                On-chain results use status counts and an evidence-completeness verdict.
                ChainReady does not convert public metadata into a safety score or audit
                claim. A proxy can be valid and still unsafe; verified source can still
                contain bugs.
              </DocCallout>
              <DocCallout tone="info" title="Bounded requests">
                Each scan has a 25-second deadline, a 20-request budget, response-size caps,
                short-lived caching, and a per-client rate limit. RPC fallbacks are tried in
                documented order, and the endpoint that answered is shown in the result.
              </DocCallout>
            </DocSection>

            <DocSection
              id="report-integrity"
              eyebrow="06 · Report integrity"
              title="What sealing proves — and what it does not"
              description="Integrity is verifiable offline. Authenticity is not part of Phase 1."
            >
              <div className="space-y-3">
                {[
                  {
                    icon: LockKeyhole,
                    title: "Source fingerprint",
                    body: "SHA-256 over normalized source: BOM removed and CRLF/CR converted to LF. The source itself is never included in the report.",
                  },
                  {
                    icon: Fingerprint,
                    title: "Report fingerprint",
                    body: "SHA-256 over a canonical JSON form with sorted keys, excluding the reportHash field. Any field change invalidates it.",
                  },
                  {
                    icon: CircleCheck,
                    title: "Verification",
                    body: "The verifier checks the schema, fingerprint, source hash format, timestamp, analyzer metadata, and recomputes the score and categories.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Authenticity scope",
                    body: "A passing check does not prove who created the report. A configured Release Passport proves only that a wallet published the matching commitment.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex gap-3.5 rounded-xl border border-border bg-card p-4"
                  >
                    <item.icon
                      className="mt-0.5 size-4 shrink-0 text-brand-strong dark:text-brand"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <DocCallout tone="info" title="Verify offline">
                Download the JSON and use /verify. The check runs entirely in the browser and
                does not upload the report.
              </DocCallout>
            </DocSection>

            <DocSection
              id="qie-networks"
              eyebrow="07 · QIE networks"
              title="Network configuration"
              description="Both QIE networks are first-class in the app, wallet flow, and documentation."
            >
              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Network</TableHead>
                      <TableHead>Chain ID</TableHead>
                      <TableHead className="hidden md:table-cell">RPC</TableHead>
                      <TableHead className="hidden lg:table-cell">Explorer</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[QIE_NETWORKS.mainnet, QIE_NETWORKS.testnet].map((network) => (
                      <TableRow key={network.id}>
                        <TableCell>
                          <p className="text-sm font-medium">{network.name}</p>
                          <p className="font-mono text-[10px] text-muted-foreground">
                            {network.chainIdHex}
                          </p>
                        </TableCell>
                        <TableCell className="font-mono text-xs">{network.chainId}</TableCell>
                        <TableCell className="hidden max-w-[220px] truncate font-mono text-[11px] text-muted-foreground md:table-cell">
                          {network.rpcUrl}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <a
                            href={network.explorerUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-xs underline-offset-4 hover:underline"
                          >
                            {network.explorerUrl.replace("https://", "")}
                          </a>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <p className="doc-p">
                Native currency is QIE with 18 decimals. Testnet has a public faucet at{" "}
                <a
                  href={QIE_NETWORKS.testnet.faucetUrl ?? "https://www.qie.digital/faucet"}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  qie.digital/faucet
                </a>
                . Environment variables can override the default RPC URLs.
              </p>

              <CodeBlock code={HARDHAT_CONFIG} filename="hardhat.config.ts" />
              <DocCallout tone="warning" title="The Phase 1 config has no deployer keys">
                ChainReady compiles and tests the registry scaffold locally with an in-memory
                Hardhat network. It does not configure QIE deployment accounts. When Phase 4
                adds deployment, read a dedicated testnet key from the environment and keep it
                out of source control; prefer a hardware wallet or keystore for mainnet.
              </DocCallout>
            </DocSection>

            <DocSection
              id="workspace"
              eyebrow="08 · Local workspace"
              title="Where projects and reports live"
              description="Public scanning remains local-first and account-free; authenticated persistence is optional and configuration-gated."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-sm font-medium">Storage behavior</p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                    <li>Key: chainready.workspace.v1 in localStorage.</li>
                    <li>Up to 20 sealed reports per project.</li>
                    <li>Reports are validated against the v1.0 schema on load.</li>
                    <li>Source code is never stored in the workspace.</li>
                    <li>Clearing browser data deletes local projects.</li>
                  </ul>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-sm font-medium">Not in Phase 1</p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                    <li>No automatic local-to-cloud migration or cross-wallet sharing.</li>
                    <li>Team roles or shared workspaces.</li>
                    <li>Server-side report storage.</li>
                    <li>Cross-device history.</li>
                    <li>Billing or plan enforcement.</li>
                  </ul>
                </div>
              </div>
              <DocCallout tone="muted" title="Export before you clear">
                Download important reports as JSON. A downloaded report can be verified
                without the workspace or the original source.
              </DocCallout>
            </DocSection>

            <DocSection
              id="api"
              eyebrow="09 · API"
              title="Network and on-chain endpoints"
              description="Public scan routes remain unauthenticated. Phase 4 account routes require a server-verified wallet session and never accept source code, private keys, or wallet credentials."
            >
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="font-mono text-xs">
                  <span className="text-brand-strong dark:text-brand">GET</span>{" "}
                  /api/network/status
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  Optional query: <code className="font-mono">?network=mainnet</code> or{" "}
                  <code className="font-mono">?network=testnet</code>. Probes documented RPC
                  fallbacks and the explorer stats API. Responses are no-store and
                  request-time only.
                </p>
              </div>
              <CodeBlock code={STATUS_RESPONSE} filename="network-status.json" />
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="font-mono text-xs">
                  <span className="text-brand-strong dark:text-brand">POST</span>{" "}
                  /api/contract/scan
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  Body: <code className="font-mono">{`{"network":"mainnet","address":"0x…"}`}</code>.
                  JSON only, 2 KB body limit, 10 requests per minute per client, and a
                  20-request upstream budget per scan. Returns status counts, 12 checks,
                  RPC evidence, limitations, and a disclaimer.
                </p>
              </div>
              <CodeBlock code={CONTRACT_SCAN_RESPONSE} filename="contract-scan.json" />
              <p className="doc-p">
                A successful health response means the public RPC answered at that moment. It
                is not an uptime SLA, validator health check, or finality guarantee. A
                successful scan means the listed checks completed against public data; it is
                not an audit. There is no public report API or attestation endpoint in Phase
                2.
              </p>
            </DocSection>

            <DocSection
              id="roadmap"
              eyebrow="10 · Roadmap"
              title="Ten phases, explicit boundaries"
              description="Each phase is scoped so a preview is never mistaken for a shipped capability."
            >
              <div className="space-y-2.5">
                {ROADMAP.map((item) => (
                  <div
                    key={item.phase}
                    className={`flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-start ${
                      item.status !== "planned"
                        ? "border-brand/30 bg-brand/6"
                        : "border-border bg-card"
                    }`}
                  >
                    <div className="flex shrink-0 items-center gap-2 sm:w-28">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Phase {item.phase}
                      </span>
                      <Badge variant={item.status !== "planned" ? "brand" : "outline"}>
                        {item.status === "shipped"
                          ? "Shipped"
                          : item.status === "current"
                            ? "Live"
                            : "Planned"}
                      </Badge>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </DocSection>

            <DocSection
              id="limitations"
              eyebrow="11 · Limitations"
              title="Read this before relying on a result"
              description="The Phase 2 boundary is part of the product, not fine print."
            >
              <div className="space-y-2.5">
                {[
                  "Source and on-chain results are separate. A clean source report does not validate deployed bytecode, and an on-chain scan does not compile or review source.",
                  "Static source review is heuristic. No compilation, execution, fuzzing, or symbolic analysis.",
                  "On-chain checks read public data at scan time. Contracts, proxy implementations, and explorer metadata can change later.",
                  "Unknown means the evidence was unavailable or incomplete. It is never a pass.",
                  "No security audit, guarantee, certification, or safety score. Every result is a prompt for human review.",
                  "Official token matching covers QUSDC and WQIE on QIE Mainnet only; it does not assess reserves, liquidity, or issuer trust.",
                  "No proof of report authorship. SHA-256 proves internal consistency; a matching active Release Passport proves wallet publication, not authorship or safety.",
                  "QIE network health depends on public RPC and explorer availability and is not an SLA.",
                  "Local workspace data can be lost if browser storage is cleared.",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2.5 rounded-lg border border-border bg-surface/40 px-3.5 py-3 text-sm leading-relaxed text-muted-foreground"
                  >
                    <TriangleAlert
                      className="mt-0.5 size-3.5 shrink-0 text-warning"
                      aria-hidden="true"
                    />
                    {item}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild>
                  <Link href="/scan">
                    Run a scan
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/verify">
                    <Fingerprint className="size-4" aria-hidden="true" />
                    Verify a report
                  </Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link href="/pricing">Pricing</Link>
                </Button>
              </div>
            </DocSection>
          </div>
        </div>
      </div>
    </>
  );
}

function DocSection({
  id,
  eyebrow,
  title,
  description,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">{title}</h2>
      {description ? (
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      ) : null}
      <div className="mt-5 space-y-4 [&_.doc-p]:text-sm [&_.doc-p]:leading-relaxed [&_.doc-p]:text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

function DocCallout({
  tone,
  title,
  children,
}: {
  tone: "info" | "warning" | "muted";
  title: string;
  children: React.ReactNode;
}) {
  const Icon = tone === "warning" ? TriangleAlert : tone === "info" ? Code2 : HardDrive;
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 ${
        tone === "warning"
          ? "border-warning/25 bg-warning/8"
          : tone === "info"
            ? "border-info/25 bg-info/8"
            : "border-border bg-muted/40"
      }`}
    >
      <Icon
        className={`mt-0.5 size-4 shrink-0 ${
          tone === "warning" ? "text-warning" : tone === "info" ? "text-info" : "text-muted-foreground"
        }`}
        aria-hidden="true"
      />
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}
