export const SITE = {
  name: "ChainReady",
  tagline: "Ship with confidence. Prove your readiness.",
  description:
    "ChainReady is the QIE-native deployment readiness platform. Scan Solidity, surface launch risks, and seal tamper-evident reports before mainnet.",
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000",
  docsUrl: "https://docs.qie.digital",
  qieUrl: "https://www.qie.digital",
  qieDevelopersUrl: "https://www.qie.digital/developers",
  hackathonUrl: "https://hackathon.qie.digital/",
  githubUrl: "https://github.com/qie-blockchain",
} as const;

export const SITE_NAV = [
  { label: "Product", href: "/#product" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Developers", href: "/#developers" },
  { label: "Pricing", href: "/pricing" },
  { label: "Support", href: "/support" },
  { label: "Docs", href: "/docs" },
] as const;

export const TOOL_NAV = [
  { label: "Scan", href: "/scan" },
  { label: "Verify", href: "/verify" },
  { label: "Passport", href: "/passport" },
  { label: "Compare", href: "/compare" },
  { label: "Explore", href: "/explore" },
  { label: "Network", href: "/network" },
  { label: "Support", href: "/support" },
] as const;
