import {
  Blocks,
  Box,
  Braces,
  Cable,
  Hammer,
  Link2,
  ScanSearch,
  ShieldCheck,
} from "lucide-react";

const TOOLS = [
  { label: "Solidity", icon: Braces },
  { label: "Hardhat", icon: Hammer },
  { label: "Foundry", icon: Box },
  { label: "Viem", icon: Link2 },
  { label: "Wagmi", icon: Cable },
  { label: "QIE", icon: Blocks },
  { label: "Blockscout", icon: ScanSearch },
  { label: "Safe", icon: ShieldCheck },
];

function ToolGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <div
      className="flex shrink-0 items-center gap-8 pr-8 sm:gap-10 sm:pr-10"
      aria-hidden={hidden || undefined}
    >
      {TOOLS.map((tool) => (
        <div
          key={tool.label}
          className="flex items-center gap-2 text-muted-foreground/70 transition-colors hover:text-foreground"
        >
          <tool.icon className="size-4" aria-hidden="true" />
          <span className="text-sm font-medium tracking-[-0.01em] whitespace-nowrap">
            {tool.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ToolMarquee() {
  return (
    <section className="border-y border-border bg-surface/30 py-7">
      <div className="container-page">
        <p className="text-center font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Built for the toolchain you already use
        </p>
        <div className="relative mt-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
          <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
            <ToolGroup />
            <ToolGroup hidden />
          </div>
        </div>
      </div>
    </section>
  );
}
