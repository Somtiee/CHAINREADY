export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: {
    label: string;
    href?: string;
    disabled?: boolean;
    note?: string;
  };
  highlighted?: boolean;
  badge?: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "developer",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Everything you need to preflight a QIE deployment on your own.",
    features: [
      "Unlimited local readiness scans",
      "20+ static source signals",
      "Readiness score and category breakdown",
      "SHA-256 report sealing and verification",
      "Local projects and build comparison",
      "Report JSON export",
      "CLI, manual DriftGuard, and Release Passport",
    ],
    cta: {
      label: "Start scanning",
      href: "/scan",
    },
  },
  {
    id: "pro",
    name: "Pro",
    price: "$9",
    period: "per month · proposed",
    description: "Automation for individual developers. Planned, not yet available.",
    features: [
      "Everything in Free",
      "Scheduled deployment monitoring",
      "Private projects",
      "Advanced integrations",
      "Custom alerting",
    ],
    cta: {
      label: "Pro is not available",
      disabled: true,
      note: "No checkout, recurring billing, or entitlement is implemented.",
    },
    highlighted: true,
    badge: "Planned",
  },
  {
    id: "team",
    name: "Team",
    price: "$29",
    period: "per month · proposed",
    description: "Shared operational tooling for small teams. Planned, not yet available.",
    features: [
      "Everything in Pro",
      "Team workspaces and roles",
      "Shared deployment history",
      "Premium API access",
      "Team policy and alert routing",
    ],
    cta: {
      label: "Team is not available",
      disabled: true,
      note: "The proposed price is not an active offer or checkout.",
    },
    badge: "Planned",
  },
];
