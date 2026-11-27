# ChainReady Launch Notes

## Proposed read-only beta

ChainReady is a QIE-native deployment readiness toolkit for local Solidity analysis, genuine read-only QIE contract reconnaissance, deterministic readiness reports, report-integrity verification, DriftGuard comparisons, and CLI/CI policy checks.

The approved beta scope is account-free and read-only. It does **not** claim to be a security audit, certify a contract, prove report authorship, or guarantee deployment safety. Release Passport publication, hosted cloud persistence, public indexing, and production payments remain disabled until their separate production gates pass.

### Highlights

- 26-rule browser-local Solidity analysis; full source is not uploaded.
- Genuine QIE Mainnet/Testnet RPC, bytecode, explorer, token, proxy, and privilege evidence.
- Deterministic JSON reports, integrity verification, print views, and DriftGuard comparisons.
- Read-only CLI and GitHub Actions policy workflow without private keys or transactions.
- Responsive Web3 deployment control-room interface with light, dark, and system themes.

### Known limitations

- No Mainnet ChainReadyRegistry deployment or verified source exists yet.
- Wallet-authenticated cloud persistence requires a separately tested Supabase configuration.
- Rate limiting is per instance, not globally authoritative.
- Production support transfers, subscriptions, treasury crediting, and entitlements are disabled.
- QIE/explorer evidence is observational and can become unavailable.

Replace this heading with the actual version, release date, repository link, and public URL only after the release checklist is complete. Do not announce `chainready.vercel.app` until it is genuinely deployed and verified.

