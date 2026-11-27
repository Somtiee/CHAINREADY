import { getAddress, isAddress, parseUnits, type Address } from "viem";
import { QIE_NETWORKS, QIE_OFFICIAL_TOKENS } from "@/lib/qie";

export const PAYMENT_PURPOSE = "Voluntary support for ChainReady development";
export const PAYMENT_CONFIRMATIONS = 1;
export const LOCAL_PAYMENT_CHAIN_ID = 31_337;

export interface PaymentConfiguration {
  environment: "production-disabled" | "local";
  enabled: boolean;
  networkName: string;
  chainId: number;
  rpcUrl: string;
  tokenAddress: Address;
  tokenName: string;
  tokenSymbol: string;
  tokenDecimals: number;
  treasuryAddress: Address | null;
  proposedAmount: string;
  amountAtomic: bigint;
  purpose: string;
  minimumConfirmations: number;
  disabledReason: string | null;
}

function configuredAddress(value: string | undefined): Address | null {
  const candidate = value?.trim();
  return candidate && isAddress(candidate) ? getAddress(candidate) : null;
}

const qUsdc = QIE_OFFICIAL_TOKENS.find(
  (token) => token.network === "mainnet" && token.symbol === "QUSDC",
);

if (!qUsdc) throw new Error("Canonical QUSDC configuration is missing.");

const paymentMode = process.env.NEXT_PUBLIC_CHAINREADY_PAYMENT_MODE === "local" ? "local" : "disabled";
const localToken = configuredAddress(process.env.NEXT_PUBLIC_CHAINREADY_LOCAL_TOKEN_ADDRESS);
const localTreasury = configuredAddress(process.env.NEXT_PUBLIC_CHAINREADY_LOCAL_TREASURY_ADDRESS);
const localReady = paymentMode === "local" && Boolean(localToken && localTreasury);

/**
 * Production transfers are deliberately disabled. Setting a treasury address is
 * not sufficient to enable them; an explicit code review and product release is
 * required. Local mode is limited to chain 31337 and a mock token.
 */
export const PAYMENT_CONFIGURATION: PaymentConfiguration = localReady
  ? {
      environment: "local",
      enabled: true,
      networkName: "Local Hardhat",
      chainId: LOCAL_PAYMENT_CHAIN_ID,
      rpcUrl: process.env.NEXT_PUBLIC_CHAINREADY_LOCAL_RPC_URL?.trim() || "http://127.0.0.1:8545",
      tokenAddress: localToken!,
      tokenName: "Mock QUSDC",
      tokenSymbol: "mQUSDC",
      tokenDecimals: 6,
      treasuryAddress: localTreasury,
      proposedAmount: "5",
      amountAtomic: parseUnits("5", 6),
      purpose: PAYMENT_PURPOSE,
      minimumConfirmations: PAYMENT_CONFIRMATIONS,
      disabledReason: null,
    }
  : {
      environment: "production-disabled",
      enabled: false,
      networkName: QIE_NETWORKS.mainnet.name,
      chainId: QIE_NETWORKS.mainnet.chainId,
      rpcUrl: QIE_NETWORKS.mainnet.rpcUrl,
      tokenAddress: getAddress(qUsdc.address),
      tokenName: qUsdc.name,
      tokenSymbol: qUsdc.symbol,
      tokenDecimals: qUsdc.decimals,
      treasuryAddress: null,
      proposedAmount: "5",
      amountAtomic: parseUnits("5", qUsdc.decimals),
      purpose: PAYMENT_PURPOSE,
      minimumConfirmations: PAYMENT_CONFIRMATIONS,
      disabledReason:
        paymentMode === "local"
          ? "Local payment mode is missing a valid mock token or local treasury address."
          : "Production support transfers are disabled until an authorized treasury is supplied and reviewed.",
    };

export const ERC20_PAYMENT_ABI = [
  {
    type: "event",
    name: "Transfer",
    inputs: [
      { indexed: true, name: "from", type: "address" },
      { indexed: true, name: "to", type: "address" },
      { indexed: false, name: "value", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "transfer",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
    ],
    outputs: [{ name: "success", type: "bool" }],
  },
] as const;
