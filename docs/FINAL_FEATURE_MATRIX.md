# ChainReady Final Feature Matrix

**Audit date:** November 27, 2026  
**Rule:** PASS requires executable or browser evidence. BLOCKED means implementation exists but a required wallet, database, reviewed registry, or genuine record was unavailable. NOT_IMPLEMENTED is intentionally absent functionality.

Evidence: **PW** Playwright production browser; **UNIT** Vitest; **LIVE** read-only QIE integration; **HH** local Hardhat; **CLI** direct CLI; **BUILD** production build; **STATIC** source/config review paired with a relevant gate.

## Public shell and marketing

| # | Feature | Route/control | Fresh evidence | Status |
|---:|---|---|---|---|
| 1 | Global header navigation | Public shell | PW route matrix | PASS |
| 2 | Desktop Tools menu | Header | PW + STATIC | PASS |
| 3 | Mobile navigation | Header | PW keyboard/touch at 390px | PASS |
| 4 | Light/dark/system theme | Global | PW light/dark matrix | PASS |
| 5 | Primary scan CTA | `/` | PW landing → scan | PASS |
| 6 | Workspace CTA | `/` | PW route + local UI | PASS |
| 7 | Documentation CTA | `/` | PW link/route | PASS |
| 8 | Labeled sample preview | `/` | PW + claim review | PASS |
| 9 | CLI/CI marketing accuracy | `/#developers` | STATIC + CLI | PASS |
| 10 | Footer/legal/external links | Public shell | PW routes + STATIC | PASS |

## Scanning and QIE evidence

| # | Feature | Route/control | Fresh evidence | Status |
|---:|---|---|---|---|
| 11 | Scan mode tabs | `/scan` | PW + component structure | PASS |
| 12 | Solidity paste/upload | Source scanner | PW + UNIT | PASS |
| 13 | Sample source loader | Source scanner | PW | PASS |
| 14 | 26-rule analyzer | Source scanner | PW + UNIT | PASS |
| 15 | Address validation | On-chain scanner | PW invalid input + UNIT | PASS |
| 16 | Mainnet/Testnet selection | Scan forms | LIVE + UNIT | PASS |
| 17 | RPC chain detection | Scan engine | LIVE 2/2 | PASS |
| 18 | Deployed bytecode check | On-chain scan | LIVE + UNIT | PASS |
| 19 | Runtime bytecode hash | On-chain result | LIVE + UNIT | PASS |
| 20 | Explorer verification status | On-chain result | LIVE + UNIT | PASS |
| 21 | ABI availability | On-chain result | LIVE + UNIT | PASS |
| 22 | Deployment transaction evidence | On-chain result | LIVE + UNIT | PASS |
| 23 | ERC-20 metadata | On-chain result | LIVE + UNIT | PASS |
| 24 | EIP-1967 proxy detection | Scan engine | UNIT | PASS |
| 25 | Ownership/privilege indicators | On-chain result | LIVE + UNIT | PASS |
| 26 | Official QUSDC/WQIE checks | Token configuration | LIVE + UNIT | PASS |
| 27 | Network health endpoint | `/api/network/status` | PW/API/BUILD | PASS |
| 28 | Network health UI | `/network` | PW responsive matrix | PASS |
| 29 | Explorer lookup | `/explore` | PW + UNIT | PASS |
| 30 | Scan timeouts/rate limits | Public scan APIs | API tests + STATIC | PASS |

## GitHub, scoring, and reports

| # | Feature | Route/control | Fresh evidence | Status |
|---:|---|---|---|---|
| 31 | Release-readiness form | `/scan` release tab | API/STATIC | PASS |
| 32 | SSRF-safe application metadata | Readiness API | UNIT/STATIC | PASS |
| 33 | GitHub URL parser | Readiness engine | UNIT | PASS |
| 34 | Repository public/existence check | Report engine | UNIT | PASS |
| 35 | README/license checks | Report engine | UNIT | PASS |
| 36 | Latest/declared commit checks | Report engine | UNIT | PASS |
| 37 | CI/test indicators | Report engine | UNIT | PASS |
| 38 | Deterministic readiness scoring | Report engine | UNIT | PASS |
| 39 | Evidence coverage/recommendation | Report engine | UNIT | PASS |
| 40 | Source report export | Source report | PW genuine download | PASS |
| 41 | Deployment report export | Release report | UNIT/STATIC | PASS |
| 42 | Print-friendly report | Release report | BUILD/STATIC | PASS |
| 43 | Source report verification | `/verify` | PW + UNIT | PASS |
| 44 | Modified report detection | `/verify` | PW altered file + UNIT | PASS |
| 45 | Cloud report integrity gate | Account report API | API tests | PASS |

## Wallet, authentication, and workspaces

| # | Feature | Route/control | Fresh evidence | Status |
|---:|---|---|---|---|
| 46 | Wallet unavailable state | Header/network | PW unconfigured state | PASS |
| 47 | Real wallet connect/disconnect | Wallet menu | No injected wallet available | BLOCKED |
| 48 | QIE wallet chain switching/rejection | Wallet menu | STATIC/UNIT only; no real approval | BLOCKED |
| 49 | Connected wallet QIE balance | `/network` | No connected wallet | BLOCKED |
| 50 | Nonce creation | `/api/auth/nonce` | API mocked tests | PASS |
| 51 | Signature verification/replay defense | `/api/auth/verify` | UNIT/API; no live DB/wallet | BLOCKED |
| 52 | HTTPS session/logout behavior | Auth APIs | UNIT; no final HTTPS origin | BLOCKED |
| 53 | Local workspace overview | `/app` | PW + UNIT | PASS |
| 54 | Local project CRUD/search/history | `/app/projects` | UNIT/component + PW route | PASS |
| 55 | Cloud project CRUD/history | `/app/cloud` | Honest PW unavailable state; no DB | BLOCKED |
| 56 | Account settings persistence | `/app/settings` | UI/API present; no DB | BLOCKED |
| 57 | Supabase RLS isolation | Migrations/pgTAP | SQL inspected; no configured DB | BLOCKED |
| 58 | Live QIE ID resolution | Account profile | No supported resolver integrated | NOT_IMPLEMENTED |

## Release Passport and discovery

| # | Feature | Route/control | Fresh evidence | Status |
|---:|---|---|---|---|
| 59 | Canonical report hashing | Passport engine | UNIT | PASS |
| 60 | Registry publish/read/update/revoke | Local contracts | HH 22/22 total | PASS |
| 61 | Browser publication state machine | Report publisher | No wallet/configured registry | BLOCKED |
| 62 | QIE Testnet registry integration | Registry config | Address unset by design | BLOCKED |
| 63 | QIE Mainnet registry integration | Registry config | Address unset; no authorization | BLOCKED |
| 64 | Passport verifier UI | `/passport` | PW responsive/empty state | PASS |
| 65 | Hash/network/revocation classification | Passport engine | UNIT | PASS |
| 66 | Genuine on-chain passport verification | `/passport` | No reviewed commitment | BLOCKED |
| 67 | Public passport detail/download/share | `/passport/[identifier]` | No genuine indexed record | BLOCKED |
| 68 | Public directory/filtering | `/explore` | Honest empty API/UI; no record | BLOCKED |
| 69 | Live embeddable badge states | Badge API | Fail-closed implementation; no record | BLOCKED |

## DriftGuard, CLI, CI, docs, and legal

| # | Feature | Route/control | Fresh evidence | Status |
|---:|---|---|---|---|
| 70 | DriftGuard upload comparison | `/compare` | PW + UNIT | PASS |
| 71 | DriftGuard fresh read-only scan | `/compare` | UNIT/STATIC + LIVE engine | PASS |
| 72 | DriftGuard JSON export | `/compare` | PW genuine download | PASS |
| 73 | CLI help/usage | CLI | Direct command exit 0 | PASS |
| 74 | CLI scan/verify/compare engine | CLI | Real Mainnet scan + UNIT | PASS |
| 75 | CLI CI policy exit semantics | CLI | UNIT; placeholder host exit 2 | PASS |
| 76 | GitHub Actions example | Workflow | STATIC; keyless/read-only/no-op until config | PASS |
| 77 | Documentation/anchors | `/docs` | PW routes + STATIC | PASS |
| 78 | Pricing honesty | `/pricing` | PW + claim review | PASS |
| 79 | Security/privacy/terms | Legal routes | PW + STATIC | PASS |
| 80 | Global 404/error states | App shell | BUILD + STATIC | PASS |
| 81 | Dedicated onboarding wizard | Dashboard | Absent | NOT_IMPLEMENTED |
| 82 | Dashboard chart visualization | Dashboard | Metrics exist; charts absent | NOT_IMPLEMENTED |
| 83 | Foundry plugin | Tooling | Correctly disclosed as absent | NOT_IMPLEMENTED |

## Phase 8C payment architecture

| # | Feature | Route/control | Fresh evidence | Status |
|---:|---|---|---|---|
| 84 | Support page and production disablement | `/support` | PW at 8 widths; button disabled | PASS |
| 85 | Treasury/deployer/payment separation | Payment config/docs | STATIC + build defaults | PASS |
| 86 | Local injected-wallet transfer journey | `/support` local mode | No injected test wallet | BLOCKED |
| 87 | Mock QUSDC transfer/revert behavior | `MockQUSDC.sol` | HH 4 payment tests | PASS |
| 88 | Exact receipt verification | Payment engine | UNIT wrong chain/token/recipient/amount/etc. | PASS |
| 89 | Duplicate local receipt prevention | Payment history | UNIT persistence/duplicate tests | PASS |
| 90 | Loading/error/rejection/payment states | Payment state engine/UI | UNIT + PW production state | PASS |
| 91 | Populated genuine local history UI | `/support` | Storage tested; no browser wallet transfer | BLOCKED |
| 92 | Production treasury/credit service | Server/payment | Deliberately absent and disabled | NOT_IMPLEMENTED |
| 93 | Recurring billing/entitlements | Product | Planned only; no checkout/contracts | NOT_IMPLEMENTED |

## Totals

| PASS | FAIL | BLOCKED | NOT_IMPLEMENTED | Total |
|---:|---:|---:|---:|---:|
| 70 | 0 | 17 | 6 | 93 |

No BLOCKED or NOT_IMPLEMENTED item is counted as PASS. The approved beta scope consists only of the 70 passed capabilities that do not require unavailable external write infrastructure.
