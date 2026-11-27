import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OnChainScanPanel } from "@/components/scan/onchain-scan-panel";

describe("OnChainScanPanel", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("renders an honest empty state without connecting a wallet", () => {
    render(<OnChainScanPanel initialNetwork="mainnet" />);
    expect(screen.getByText("No on-chain scan yet")).toBeInTheDocument();
    expect(screen.getByText(/read-only and account-free/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run on-chain scan" })).toBeEnabled();
  });

  it("rejects an invalid address without calling the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<OnChainScanPanel initialNetwork="mainnet" />);

    await user.type(screen.getByLabelText("Contract address"), "0x1234");
    await user.click(screen.getByRole("button", { name: "Run on-chain scan" }));

    expect(await screen.findByText(/not a valid EVM address/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows loading and upstream error states", async () => {
    let resolveFetch: ((response: Response) => void) | undefined;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<OnChainScanPanel initialNetwork="mainnet" />);

    await user.type(
      screen.getByLabelText("Contract address"),
      "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5",
    );
    await user.click(screen.getByRole("button", { name: "Run on-chain scan" }));
    expect(await screen.findByRole("button", { name: "Scanning QIE…" })).toBeDisabled();

    resolveFetch?.(
      Response.json(
        { error: "QIE explorer unavailable." },
        { status: 502 },
      ),
    );

    expect(await screen.findByText("Scan not completed")).toBeInTheDocument();
    expect(screen.getByText("QIE explorer unavailable.")).toBeInTheDocument();
  }, 10_000);
});
