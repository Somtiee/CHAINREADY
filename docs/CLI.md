# ChainReady CLI and GitHub Actions

The CLI is a lightweight Node.js 22 entry point for read-only QIE scanning, report integrity checks, DriftGuard comparison, and deterministic CI policy gates. It never loads private keys, signs messages, or submits transactions.

## Run locally

From the project directory:

```bash
npm run cli -- scan --chain qie-mainnet --address 0x1234567890123456789012345678901234567890
npm run cli -- verify --report report.json
npm run cli -- compare --previous old.json --current new.json
npm run cli -- ci --config chainready.config.json
```

The scan command reuses ChainReady&apos;s `/api/contract/scan` engine. It defaults to `http://localhost:3000`; use `--api https://your-chainready-host.example` or set `CHAINREADY_API_URL` for a deployed instance. The service must be running and reachable. This keeps RPC budgets, explorer handling, input validation, and honest unknown states aligned with the web scanner.

On Windows PowerShell the same npm commands work without shell-specific environment syntax:

```powershell
$env:CHAINREADY_API_URL = "https://your-chainready-host.example"
npm run cli -- scan --chain qie-testnet --address 0x1234567890123456789012345678901234567890
$LASTEXITCODE
```

Output is JSON on standard output. Diagnostics go to standard error.

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Command completed and configured policy passed. |
| `1` | Report integrity or a policy backed by available evidence failed. |
| `2` | Invalid usage, unavailable scan service, unreadable input, or required evidence remained unavailable. |

Unknown evidence never produces a passing policy result. Code `2` is separate from a confirmed policy failure so CI logs retain the distinction; both are non-zero and fail a normal GitHub Actions step.

## CI configuration

Copy `chainready.config.example.json` to `chainready.config.json`, replace the address/API, and review every threshold. Supported inputs are:

- `scan`: `chain`, `address`, and optional `api`.
- `report`: exported report path for integrity/score policy.
- `previous` and `current`: report paths for DriftGuard policy.
- `policy.minimumScore`.
- `policy.allowedRecommendations`.
- `policy.maxFailures`, `maxWarnings`, and `maxUnknown`.
- `policy.requireVerifiedContract`.
- `policy.failOnDrift`.

Paths resolve from the current working directory. The example workflow at `.github/workflows/chainready.yml` uses read-only permissions, Node 22, `npm ci`, and the checked-in config. It does nothing except show a configuration notice until `chainready.config.json` exists.

Do not put deployer keys, wallet seeds, service-role keys, or transaction steps in the workflow. GitHub&apos;s workflow syntax and security behavior remain governed by the official GitHub Actions documentation.

## Scope

DriftGuard compares evidence present in ChainReady source, deployment-readiness, and on-chain reports. It detects runtime bytecode, EIP-1967 implementation, known owner/admin signals, explorer verification, GitHub commit, token configuration, and readiness-result changes where those fields are available. It is not a source diff, execution trace, scheduled monitor, or security audit.
