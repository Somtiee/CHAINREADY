export type QieNetworkId = "mainnet" | "testnet";

export interface QieNetwork {
  id: QieNetworkId;
  name: string;
  shortName: string;
  chainId: number;
  chainIdHex: string;
  rpcUrl: string;
  fallbackRpcUrl: string;
  /** Public RPC endpoints in official documentation order. The first entry is the primary. */
  rpcUrls: readonly string[];
  explorerUrl: string;
  faucetUrl: string | null;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  testnet: boolean;
  description: string;
}

function normalizeUrl(value: string) {
  return value.trim().replace(/\/+$/, "");
}

function uniqueUrls(values: string[]) {
  return Array.from(new Set(values.map(normalizeUrl).filter(Boolean)));
}

const MAINNET_RPC = normalizeUrl(
  process.env.NEXT_PUBLIC_QIE_MAINNET_RPC_URL?.trim() || "https://rpc1mainnet.qie.digital",
);
const TESTNET_RPC = normalizeUrl(
  process.env.NEXT_PUBLIC_QIE_TESTNET_RPC_URL?.trim() || "https://rpc1testnet.qie.digital",
);

const MAINNET_RPC_URLS = uniqueUrls([
  MAINNET_RPC,
  "https://rpc1mainnet.qie.digital",
  "https://rpc2mainnet.qie.digital",
  "https://rpc3mainnet.qie.digital",
  "https://rpc4mainnet.qie.digital",
  "https://rpc5mainnet.qie.digital",
]);

const TESTNET_RPC_URLS = uniqueUrls([
  TESTNET_RPC,
  "https://rpc1testnet.qie.digital",
  "https://rpc2testnet.qie.digital",
  "https://rpc3testnet.qie.digital",
  "https://rpc4testnet.qie.digital",
  "https://rpc5testnet.qie.digital",
  "https://rpc6testnet.qie.digital",
]);

export const QIE_NETWORKS: Record<QieNetworkId, QieNetwork> = {
  mainnet: {
    id: "mainnet",
    name: "QIE Mainnet",
    shortName: "Mainnet",
    chainId: 1990,
    chainIdHex: "0x7c6",
    rpcUrl: MAINNET_RPC,
    fallbackRpcUrl: "https://rpc2mainnet.qie.digital",
    rpcUrls: MAINNET_RPC_URLS,
    explorerUrl: "https://mainnet.qie.digital",
    faucetUrl: null,
    nativeCurrency: { name: "QIE", symbol: "QIE", decimals: 18 },
    testnet: false,
    description: "Production QIE network. Treat every deployment as permanent.",
  },
  testnet: {
    id: "testnet",
    name: "QIE Testnet",
    shortName: "Testnet",
    chainId: 1983,
    chainIdHex: "0x7bf",
    rpcUrl: TESTNET_RPC,
    fallbackRpcUrl: "https://rpc2testnet.qie.digital",
    rpcUrls: TESTNET_RPC_URLS,
    explorerUrl: "https://testnet.qie.digital",
    faucetUrl: "https://www.qie.digital/faucet",
    nativeCurrency: { name: "QIE", symbol: "QIE", decimals: 18 },
    testnet: true,
    description: "Public QIE test network with a free faucet. Start here.",
  },
};

export const QIE_NETWORK_LIST = [QIE_NETWORKS.mainnet, QIE_NETWORKS.testnet] as const;

export function getQieNetwork(id: QieNetworkId): QieNetwork {
  return QIE_NETWORKS[id];
}

export function isQieNetworkId(value: unknown): value is QieNetworkId {
  return value === "mainnet" || value === "testnet";
}

export function qieAddChainParams(network: QieNetwork) {
  return {
    chainId: network.chainIdHex,
    chainName: network.name,
    nativeCurrency: network.nativeCurrency,
    rpcUrls: [...network.rpcUrls],
    blockExplorerUrls: [network.explorerUrl],
  };
}

export function qieExplorerAddress(network: QieNetwork, address: string) {
  return `${network.explorerUrl}/address/${address}`;
}

export function qieExplorerTransaction(network: QieNetwork, hash: string) {
  return `${network.explorerUrl}/tx/${hash}`;
}

export interface QieOfficialToken {
  network: QieNetworkId;
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  /** Public reference used when the token was verified. */
  referenceUrl: string;
  note: string;
}

/**
 * Token contracts confirmed against the QIE explorer on November 23, 2026.
 * QUSDC metadata is also published on https://www.qie.digital/qusdc. WQIE is
 * included because its explorer token metadata and address are consistent,
 * but the contract source is not verified on the explorer.
 */
export const QIE_OFFICIAL_TOKENS: readonly QieOfficialToken[] = [
  {
    network: "mainnet",
    address: "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5",
    name: "QUSDC",
    symbol: "QUSDC",
    decimals: 6,
    referenceUrl: "https://www.qie.digital/qusdc",
    note: "Verified ERC-20 on the QIE explorer; source verification is marked partial.",
  },
  {
    network: "mainnet",
    address: "0x0087904D95BEe9E5F24dc8852804b547981A9139",
    name: "Wrapped QIE",
    symbol: "WQIE",
    decimals: 18,
    referenceUrl:
      "https://mainnet.qie.digital/address/0x0087904D95BEe9E5F24dc8852804b547981A9139",
    note: "ERC-20 token metadata confirmed on the QIE explorer; source is not verified.",
  },
];

export function findOfficialToken(network: QieNetworkId, address: string) {
  const normalized = address.toLowerCase();
  return (
    QIE_OFFICIAL_TOKENS.find(
      (token) => token.network === network && token.address.toLowerCase() === normalized,
    ) ?? null
  );
}
