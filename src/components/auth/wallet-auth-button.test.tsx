import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
vi.mock("wagmi", () => ({ useAccount: () => ({ address: undefined, chainId: undefined, isConnected: false }), useSignMessage: () => ({ signMessageAsync: vi.fn() }) }));
import { WalletAuthButton } from "./wallet-auth-button";
describe("WalletAuthButton", () => {
  it("keeps authentication disabled and honest when persistence is unconfigured", async () => { vi.stubGlobal("fetch", vi.fn(async () => Response.json({ persistence: { configured: false, message: "Not configured" }, authenticated: false, session: null }))); render(<WalletAuthButton/>); await waitFor(() => expect(screen.getByText("Cloud not configured")).toBeInTheDocument()); });
});

