import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
const account = vi.fn();
vi.mock("wagmi", () => ({ useAccount: () => account(), useConnect: () => ({ connectors: [{ uid: "qie", name: "QIE Wallet" }], connect: vi.fn(), isPending: false, error: null }), useDisconnect: () => ({ disconnect: vi.fn() }), useSwitchChain: () => ({ switchChain: vi.fn(), isPending: false }) }));
vi.mock("@/lib/use-mounted", () => ({ useMounted: () => true }));
import { WalletButton } from "./wallet-button";
describe("WalletButton", () => {
  it("offers wallet connection without implying authentication", () => { account.mockReturnValue({ isConnected: false }); render(<WalletButton/>); expect(screen.getByRole("button", { name: /connect wallet/i })).toBeInTheDocument(); });
  it("shows a connected QIE address and network", () => { account.mockReturnValue({ isConnected: true, address: "0x0000000000000000000000000000000000000001", chain: { id: 1983 } }); render(<WalletButton/>); expect(screen.getByText("Testnet")).toBeInTheDocument(); });
});

