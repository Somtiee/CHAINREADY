import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { defineChain } from "viem";
import { QIE_NETWORKS } from "@/lib/qie";

export const qieMainnet = defineChain({
  id: QIE_NETWORKS.mainnet.chainId,
  name: QIE_NETWORKS.mainnet.name,
  nativeCurrency: QIE_NETWORKS.mainnet.nativeCurrency,
  rpcUrls: {
    default: {
      http: [QIE_NETWORKS.mainnet.rpcUrl],
    },
  },
  blockExplorers: {
    default: {
      name: "QIE Mainnet Explorer",
      url: QIE_NETWORKS.mainnet.explorerUrl,
    },
  },
  testnet: false,
});

export const qieTestnet = defineChain({
  id: QIE_NETWORKS.testnet.chainId,
  name: QIE_NETWORKS.testnet.name,
  nativeCurrency: QIE_NETWORKS.testnet.nativeCurrency,
  rpcUrls: {
    default: {
      http: [QIE_NETWORKS.testnet.rpcUrl],
    },
  },
  blockExplorers: {
    default: {
      name: "QIE Testnet Explorer",
      url: QIE_NETWORKS.testnet.explorerUrl,
    },
  },
  testnet: true,
});

export const localHardhat = defineChain({
  id: 31_337,
  name: "Local Hardhat",
  nativeCurrency: { name: "Local Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: ["http://127.0.0.1:8545"] } },
  testnet: true,
});

export const wagmiConfig = createConfig({
  chains: [qieMainnet, qieTestnet, localHardhat],
  connectors: [
    injected({
      shimDisconnect: true,
    }),
  ],
  transports: {
    [qieMainnet.id]: http(QIE_NETWORKS.mainnet.rpcUrl, {
      timeout: 12_000,
      retryCount: 2,
    }),
    [qieTestnet.id]: http(QIE_NETWORKS.testnet.rpcUrl, {
      timeout: 12_000,
      retryCount: 2,
    }),
    [localHardhat.id]: http("http://127.0.0.1:8545", {
      timeout: 5_000,
      retryCount: 0,
    }),
  },
  ssr: true,
});
