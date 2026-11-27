import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/app" }));
vi.mock("@/components/web3/wallet-button", () => ({ WalletButton: () => <span>Wallet</span> }));
vi.mock("@/components/auth/wallet-auth-button", () => ({ WalletAuthButton: () => <span>Sign in</span> }));
vi.mock("@/components/theme-toggle", () => ({ ThemeToggle: () => <span>Theme</span> }));
vi.mock("@/components/brand/logo", () => ({ Logo: () => <span>ChainReady</span> }));
vi.mock("@/lib/workspace/use-workspace", () => ({ useWorkspace: () => ({ projects: [], hydrated: true }) }));
import { AppShell } from "./app-shell";
describe("dashboard navigation", () => {
  it("exposes cloud dashboard and settings in responsive navigation", () => { render(<AppShell><p>Dashboard content</p></AppShell>); expect(screen.getAllByRole("link", { name: /cloud dashboard/i }).length).toBeGreaterThan(0); expect(screen.getAllByRole("link", { name: /settings/i }).length).toBeGreaterThan(0); expect(screen.getByRole("button", { name: /open navigation/i })).toBeInTheDocument(); });
});

