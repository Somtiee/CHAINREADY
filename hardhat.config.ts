import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-chai-matchers";

const testnetDeployerKey = process.env.QIE_DEPLOYER_KEY?.trim();
const mainnetDeployerKey = process.env.QIE_MAINNET_DEPLOYER_KEY?.trim();

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./.hardhat/cache",
    artifacts: "./.hardhat/artifacts",
  },
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
    qieTestnet: {
      url: process.env.QIE_TESTNET_RPC_URL?.trim() || "https://rpc1testnet.qie.digital",
      chainId: 1983,
      accounts: testnetDeployerKey ? [testnetDeployerKey] : [],
    },
    qieMainnet: {
      url: process.env.QIE_MAINNET_RPC_URL?.trim() || "https://rpc1mainnet.qie.digital",
      chainId: 1990,
      accounts: mainnetDeployerKey ? [mainnetDeployerKey] : [],
    },
  },
};

export default config;
