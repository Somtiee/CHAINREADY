import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Braces,
  CircleCheck,
  Code2,
  FileJson2,
  GitBranch,
  Hammer,
  Link2,
  Terminal,
} from "lucide-react";
import { CodeBlock } from "@/components/common/code-block";
import { SectionHeading } from "@/components/marketing/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

const VIEM_SNIPPET = `import { createPublicClient, http } from "viem";

const qieTestnet = {
  id: 1983,
  name: "QIE Testnet",
  nativeCurrency: { name: "QIE", symbol: "QIE", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc1testnet.qie.digital"] } },
} as const;

const client = createPublicClient({
  chain: qieTestnet,
  transport: http(),
});

const [chainId, blockNumber] = await Promise.all([
  client.getChainId(),
  client.getBlockNumber(),
]);`;

const REPORT_SNIPPET = `{
  "schemaVersion": "1.0",
  "network": "testnet",
  "contractName": "PayrollVault.sol",
  "score": 64,
  "grade": "at-risk",
  "summary": { "critical": 0, "high": 4, "medium": 1, "low": 2, "info": 3, "passed": 11, "total": 21 },
  "sourceHash": "9f2c…e41a",
  "reportHash": "4f8a…0a7d",
  "analyzer": { "name": "ChainReady Static Analyzer", "version": "0.1.0", "mode": "static-source" },
  "disclaimer": "Static source review only. Not a security audit."
}`;

const CAPABILITIES = [
  {
    icon: Code2,
    title: "Readable report schema",
    description:
      "Every scan exports a versioned JSON report with checks, evidence, score, and SHA-256 fingerprints.",
  },
  {
    icon: GitBranch,
    title: "Build comparison",
    description:
      "Keep scan history in a local project and compare two reports to see which findings changed.",
  },
  {
    icon: Link2,
    title: "Standard EVM stack",
    description:
      "Built with Viem and Wagmi, configured for QIE mainnet and testnet, and documented for Hardhat.",
  },
];

export function DeveloperSection() {
  return (
    <section id="developers" className="section-pad border-t border-border">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Developer tools"
            title="Drop it into the workflow you already have."
            description="No proprietary runtime. ChainReady speaks Solidity, JSON, Viem, and the standard QIE RPC endpoints."
          />
          <Button asChild variant="outline" className="shrink-0">
            <Link href="/docs">
              <BookOpen className="size-4" aria-hidden="true" />
              Read the docs
            </Link>
          </Button>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-brand-strong dark:text-brand">
                  <Terminal className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold tracking-[-0.01em]">
                    Configure QIE in minutes
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Real configs for the current Phase 1 toolchain.
                  </p>
                </div>
              </div>
              <Badge variant="outline">Copy-ready</Badge>
            </div>

            <Tabs defaultValue="hardhat" className="mt-5">
              <TabsList className="w-full justify-start sm:w-fit">
                <TabsTrigger value="hardhat">
                  <Hammer className="size-3" aria-hidden="true" />
                  Hardhat
                </TabsTrigger>
                <TabsTrigger value="viem">
                  <Braces className="size-3" aria-hidden="true" />
                  Viem
                </TabsTrigger>
                <TabsTrigger value="report">
                  <FileJson2 className="size-3" aria-hidden="true" />
                  Report JSON
                </TabsTrigger>
              </TabsList>
              <TabsContent value="hardhat" className="mt-4">
                <CodeBlock code={HARDHAT_CONFIG} filename="hardhat.config.ts" />
              </TabsContent>
              <TabsContent value="viem" className="mt-4">
                <CodeBlock code={VIEM_SNIPPET} filename="qie-client.ts" />
              </TabsContent>
              <TabsContent value="report" className="mt-4">
                <CodeBlock code={REPORT_SNIPPET} filename="readiness-report.json" />
              </TabsContent>
            </Tabs>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CircleCheck className="size-3.5 text-success" aria-hidden="true" />
                EVM compatible
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CircleCheck className="size-3.5 text-success" aria-hidden="true" />
                No proprietary SDK
              </span>
              <Link
                href="/docs#qie-networks"
                className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
              >
                Full network reference
                <ArrowUpRight className="size-3" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {CAPABILITIES.map((capability) => (
              <div
                key={capability.title}
                className="flex flex-1 items-start gap-4 rounded-2xl border border-border bg-card p-5"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-brand-strong [&_svg]:size-4 dark:text-brand">
                  <capability.icon aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold tracking-[-0.01em]">
                    {capability.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {capability.description}
                  </p>
                </div>
              </div>
            ))}

            <div className="rounded-2xl border border-border bg-surface/40 p-5">
              <div className="flex items-center gap-2">
                <Badge variant="success">Available</Badge>
                <span className="font-mono text-[10px] text-muted-foreground">CLI + CI</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                The ChainReady CLI supports scans, report verification, drift comparison,
                and policy-based CI exit codes. An example GitHub Actions workflow is included;
                a dedicated Foundry plugin remains unimplemented.
              </p>
              <Link
                href="/docs#roadmap"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium underline-offset-4 hover:underline"
              >
                Implementation roadmap
                <ArrowRight className="size-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
