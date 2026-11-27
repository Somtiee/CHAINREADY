export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What does ChainReady do today?",
    answer:
      "ChainReady combines browser-local Solidity source review with genuine read-only QIE contract reconnaissance, readiness reports, integrity verification, comparison tools, a local workspace, and a CLI/CI policy runner. Optional wallet authentication, cloud persistence, and Release Passport publication are available only when their server and registry configuration is present.",
  },
  {
    question: "Is the readiness score a security audit?",
    answer:
      "No. The score is a heuristic summary of static signals, not an audit or a guarantee. ChainReady does not prove a contract is safe, and a high score is not permission to skip review. Every report includes this limitation and should be treated as a prompt for human review.",
  },
  {
    question: "Does my source code leave my browser?",
    answer:
      "No. Static analysis and SHA-256 sealing run locally in the browser. Source is not uploaded to a ChainReady server and is not stored in the local or cloud workspace. Reports contain hashes, findings, and short evidence snippets, not the full source. QIE network and contract checks send only public chain identifiers and contract addresses.",
  },
  {
    question: "What is a sealed report?",
    answer:
      "A sealed report includes a SHA-256 fingerprint computed over a canonical form of the report. If any covered field changes, integrity verification fails. This proves internal consistency, not authorship or contract safety. When a configured Release Passport registry is used, the canonical report hash can also be compared independently with a genuine QIE commitment.",
  },
  {
    question: "Which QIE networks are supported?",
    answer:
      "ChainReady is configured for QIE Mainnet (chain ID 1990) and QIE Testnet (chain ID 1983), with public RPC and explorer links from the official QIE documentation. The network health page checks RPC availability and reads chain ID, block height, and gas price.",
  },
  {
    question: "Can I verify a deployed contract on QIE?",
    answer:
      "Yes. The contract scanner checks deployed bytecode, runtime hash, available explorer verification and ABI evidence, proxy indicators, token metadata, deployment evidence, and safely detectable ownership controls. Unavailable explorer or RPC evidence is reported as UNKNOWN rather than passed.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No account is required for scanning, reports, comparison, or verification. Projects and reports can stay in browser storage. Optional wallet-signature authentication and owner-scoped cloud persistence work only when Supabase is configured; team roles are not implemented.",
  },
  {
    question: "Is ChainReady free?",
    answer:
      "Yes. Public scans, reports, verification, manual DriftGuard, the CLI, basic project management, and Release Passport publication have no ChainReady service fee. Pro ($9/month proposed) and Team ($29/month proposed) are unavailable previews. Optional QUSDC support is production-disabled until an authorized treasury and verification service are reviewed.",
  },
  {
    question: "Does it work with Hardhat and Foundry?",
    answer:
      "The repository includes a lightweight ChainReady CLI and an example GitHub Actions workflow for read-only scans, report verification, comparison, and CI policy checks. Hardhat and Viem examples are documented. A dedicated Foundry plugin is not implemented.",
  },
  {
    question: "Can I use ChainReady for another EVM chain?",
    answer:
      "The static source analyzer is EVM-oriented, but live network, contract, wallet, and passport features are intentionally scoped to QIE Mainnet and Testnet. Other chains are unsupported.",
  },
];
