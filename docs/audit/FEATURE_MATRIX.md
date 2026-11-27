# ChainReady Phase 8A Feature Matrix

**Audit date:** November 26, 2026  
**Scope:** repository state, public UI, APIs, local persistence, Web3 integrations, contracts, CLI, CI, and release documentation  
**Rule:** PASS means the behavior was exercised by a browser, unit/API test, contract simulation, live read-only QIE query, build check, or a combination. Configuration-dependent workflows are BLOCKED when the required external system is absent.

Evidence keys:

- **E2E** — Playwright production-mode run at 390px, 768px, and 1440px.
- **UNIT/API** — Vitest component, engine, route, hashing, authentication, and policy tests.
- **QIE-LIVE** — opt-in real read-only QIE Mainnet/Testnet tests.
- **HH** — local Hardhat compile/tests; no external transaction.
- **CLI** — CLI unit/integration checks and direct command execution.
- **BUILD** — Next.js production build and route manifest.
- **STATIC** — source/configuration inspection paired with a relevant executable check.

## Public shell and marketing

| # | Feature | Route / control | Expected and actual behavior | Dependencies | Test / evidence | Status | Required fix |
|---:|---|---|---|---|---|---|---|
| 1 | Global header navigation | All public routes | Product, tools, pricing, docs, app, and scan links route correctly; confirmed in production UI. | Next router | E2E route/navigation matrix | PASS | None |
| 2 | Desktop tools menu | Global header / Tools | Opens accessible menu with scanner, verifier, compare, explorer, and network destinations. | Radix dropdown | E2E + STATIC | PASS | None |
| 3 | Mobile navigation | Header menu button | Opens by keyboard/touch and routes to Docs at 390px. | Radix dialog | E2E; screenshot 08 | PASS | None |
| 4 | Theme control | Global theme button | Light/dark/system control is present and uses class-based tokens without console errors. | next-themes | E2E + STATIC | PASS | None |
| 5 | Landing primary scan CTA | `/` | Routes to `/scan`. | Next router | E2E; screenshot 01 | PASS | None |
| 6 | Landing workspace CTA | `/` | Routes to local workspace. | Next router/localStorage | E2E + STATIC | PASS | None |
| 7 | Landing docs CTA | `/` | Routes to `/docs`. | Next router | E2E | PASS | None |
| 8 | Landing product preview | `/` | Clearly labeled sample report; does not present demo data as genuine. | Demo fixture | E2E + STATIC | PASS | None |
| 9 | CLI/CI marketing claim | `/#developers` | Now identifies shipped CLI/CI and separately states the Foundry plugin is absent. | CLI/workflow | E2E regression | PASS | None; fixed in Phase 8A |
| 10 | Footer links/disclaimers | All public routes | Platform, developer, legal, QIE, and Hackathon links render with independent-project wording. | Static content | E2E route matrix | PASS | None |

## Scanning and QIE evidence

| # | Feature | Route / control | Expected and actual behavior | Dependencies | Test / evidence | Status | Required fix |
|---:|---|---|---|---|---|---|---|
| 11 | Scan mode tabs | `/scan` | Source, on-chain, and release-report panels switch without discarding architecture. | Radix tabs | E2E + STATIC | PASS | None |
| 12 | Solidity paste/upload | `/scan` source tab | Accepts bounded local source input; full source stays in browser. | File API | E2E + UNIT | PASS | None |
| 13 | Sample source loader | Source tab / Load sample | Loads explicitly labeled sample source. | Local fixture | E2E | PASS | None |
| 14 | Static analyzer | Source tab / Analyze source | Runs 26-rule local analysis and produces genuine findings. | readiness analyzer | E2E + UNIT | PASS | None |
| 15 | Contract address validation | On-chain tab | Rejects malformed/zero addresses before network work. | Viem/address parser | E2E + UNIT | PASS | None |
| 16 | QIE network selection | On-chain/release forms | Mainnet 1990 and Testnet 1983 are selectable and mapped correctly. | QIE config | QIE-LIVE + UNIT | PASS | None |
| 17 | RPC chain detection | Scanner/network API | Confirms observed chain ID and never passes a mismatch. | Public QIE RPC | QIE-LIVE 2/2 | PASS | None |
| 18 | Deployed bytecode check | `/api/contract/scan` | Distinguishes contract, EOA/no-code, and unavailable evidence. | `eth_getCode` | QIE-LIVE + UNIT | PASS | None |
| 19 | Runtime bytecode hash | On-chain report | Computes keccak256 only from returned runtime code. | Viem | QIE-LIVE + UNIT | PASS | None |
| 20 | Explorer source status | On-chain report | Reports verified/partial/unverified/unknown honestly. | QIE Blockscout API | QIE-LIVE + UNIT | PASS | None |
| 21 | ABI availability | On-chain report | Requires published explorer ABI; absence is UNKNOWN, not PASS. | Explorer API | QIE-LIVE + UNIT | PASS | None |
| 22 | Deployment transaction evidence | On-chain report | Shows genuine transaction/block/creator evidence when indexed. | Explorer API | QIE-LIVE + UNIT | PASS | None |
| 23 | ERC-20 metadata | On-chain report | Safely probes name/symbol/decimals/supply and preserves partial/unavailable states. | Read-only RPC | QIE-LIVE + UNIT | PASS | None |
| 24 | EIP-1967 proxy detection | On-chain report | Reads implementation, beacon, and admin slots with code confirmation. | RPC/EIP-1967 | UNIT | PASS | None |
| 25 | Ownership/privilege indicators | On-chain report | Reads known getters and verified ABI indicators without claiming exhaustive authority analysis. | RPC/explorer | QIE-LIVE + UNIT | PASS | None |
| 26 | Official token configuration | On-chain report | Matches tracked Mainnet QUSDC/WQIE addresses and validates available metadata. | QIE constants | QIE-LIVE + UNIT | PASS | None |
| 27 | Network health endpoint | `/api/network/status` | Reports chain ID, block, gas, latency, endpoint attempts, and explorer reachability. | Public RPC/explorer | API + E2E | PASS | None |
| 28 | Network health UI refresh | `/network` | Loading, success/degraded/error, retry, and refresh controls render without console errors. | Network API | E2E | PASS | None |
| 29 | Explorer address lookup | `/explore` | Validates address and opens the selected official explorer; does not fake reconnaissance. | QIE config | E2E + UNIT | PASS | None |
| 30 | Scanner timeouts/rate limits | Scan APIs | Enforces body limits, deadlines, retry budgets, and per-instance throttles. | Server memory/RPC | API + STATIC | PASS | None |

## GitHub, scoring, and reports

| # | Feature | Route / control | Expected and actual behavior | Dependencies | Test / evidence | Status | Required fix |
|---:|---|---|---|---|---|---|---|
| 31 | Release readiness form | `/scan` release tab | Accepts project/network/address and bounded optional GitHub, commit, and app URL metadata. | Readiness API | API + STATIC | PASS | None |
| 32 | SSRF-safe application URL | Release form/API | Validates HTTP(S), stores metadata, and never fetches the supplied URL. | Zod/URL | API + STATIC | PASS | None |
| 33 | Public GitHub repository parser | Readiness API | Only canonical public github.com owner/repository URLs are accepted. | GitHub REST | UNIT | PASS | None |
| 34 | Repository visibility/existence | Readiness report | Uses genuine GitHub REST results; unavailable evidence becomes UNKNOWN. | GitHub REST | UNIT | PASS | None |
| 35 | README/license checks | Readiness report | Reports detected, missing, or unavailable metadata separately. | GitHub REST | UNIT | PASS | None |
| 36 | Latest/declared commit checks | Readiness report | Latest metadata is linked; declared SHA must exist when supplied. | GitHub REST | UNIT | PASS | None |
| 37 | CI/test indicators | Readiness report | Uses workflow count/root names only and never executes repository code. | GitHub REST | UNIT | PASS | None |
| 38 | Readiness scoring | Report engine | Weighted category score recomputes deterministically. | Pure score engine | UNIT | PASS | None |
| 39 | Evidence coverage/recommendation | Report engine | UNKNOWN lowers coverage; mandatory/critical failures prevent READY. | Pure score engine | UNIT | PASS | None |
| 40 | Source report JSON export | Source report / Download | Downloads parseable sealed JSON. | Blob/File API | E2E | PASS | None |
| 41 | Deployment report JSON export | Release report / Export | Export implementation uses the validated report object. | Blob/File API | UNIT + STATIC | PASS | None |
| 42 | Print-friendly report | Release report / Print | Calls browser print and includes print CSS; no server action or fabricated result. | Browser print | STATIC + BUILD | PASS | None |
| 43 | Source report verification | `/verify` | Recomputes schema, report hash, source-hash format, score, and timestamp. | Web Crypto | E2E + UNIT; screenshot 03 | PASS | None |
| 44 | Modified report detection | `/verify` | Altering exported report content fails fingerprint verification. | Web Crypto | E2E + UNIT; screenshot 04 | PASS | None |
| 45 | Cloud report integrity gate | `/api/account/reports` | Recomputes source/deployment integrity and scoring before persistence. | Auth/Supabase | API regression | PASS | None; fixed in Phase 8A |

## Wallet, authentication, and workspaces

| # | Feature | Route / control | Expected and actual behavior | Dependencies | Test / evidence | Status | Required fix |
|---:|---|---|---|---|---|---|---|
| 46 | Read-only injected wallet control | Header/`/network` | Correctly disables or explains connection when no injected provider exists. | Wagmi/injected wallet | E2E + STATIC | PASS | None |
| 47 | Real wallet connect/disconnect | Wallet menu | Implementation exists, but no browser wallet extension was available for an independent live run. | Injected wallet | Environment limitation | BLOCKED | Retest with an approved QIE/EVM wallet |
| 48 | QIE chain switching | Wallet menu | Uses 1990/1983 chain definitions; real wallet approval/rejection was unavailable. | Injected wallet | UNIT/STATIC only | BLOCKED | Retest switch, add-chain, and rejection in wallet |
| 49 | Wallet balance | `/network` wallet panel | Read-only balance implementation exists; no connected wallet was available. | Wallet + RPC | Environment limitation | BLOCKED | Retest with funded test address; no transfer |
| 50 | Nonce creation | `/api/auth/nonce` | Bounded, expiring, one-time nonce flow and origin/rate checks are tested. | Supabase | API mocked | PASS | None |
| 51 | Signature verification/replay defense | `/api/auth/verify` | Server verification and atomic consume tests pass; live DB-backed wallet journey unavailable. | Wallet + Supabase | UNIT/API | BLOCKED | Execute against configured Supabase and real wallet |
| 52 | Secure session/logout/status | Auth APIs | HttpOnly strict cookie logic is tested; deployed cookie/proxy behavior unavailable. | Supabase/HTTPS | UNIT/API | BLOCKED | Validate on final HTTPS deployment |
| 53 | Local workspace overview | `/app` | Local metrics, recent reports, empty states, and scan CTAs work without login. | localStorage | E2E + UNIT | PASS | None |
| 54 | Local project create/search/delete | `/app/projects` | Validated/capped ownerless browser-local workflow is covered by store/component tests. | localStorage | UNIT/component | PASS | None |
| 55 | Cloud project CRUD/history | `/app/cloud` | Fails closed with an explicit unconfigured state; live persistence unavailable. | Supabase | E2E; screenshot 06 | BLOCKED | Configure DB, migrate, and run ownership journey |
| 56 | Account settings persistence | `/app/settings` | UI/API exist; real profile write unavailable without Supabase. | Supabase | API/static | BLOCKED | Configure DB and validate update/isolation |
| 57 | Supabase RLS isolation | Migrations/pgTAP | Policies and tests exist, but no database was configured to execute pgTAP. | Supabase/Postgres | Static SQL review | BLOCKED | Apply migrations and run pgTAP as anon/user A/user B |
| 58 | QIE ID resolution | Account profile | A field can display stored QIE ID, but no supported resolver is implemented. | Official QIE ID API | Source inspection | NOT_IMPLEMENTED | Add only when an official supported API is available |

## Release Passport and public discovery

| # | Feature | Route / control | Expected and actual behavior | Dependencies | Test / evidence | Status | Required fix |
|---:|---|---|---|---|---|---|---|
| 59 | Canonical report hashing | Passport engine | RFC 8785-compatible payload canonicalization and SHA-256 tests pass. | Web Crypto | UNIT | PASS | None |
| 60 | Registry publish/read/update/revoke | `ChainReadyRegistry.sol` | Publisher-scoped local simulation passes duplicates, permissions, hash, update, and revocation cases. | Hardhat | HH 18/18 total | PASS | None |
| 61 | Browser publication state machine | Report / Publish Passport | Review, approval, submission, rejection, confirmation, and indexing code exists; no configured registry. | Wallet + registry | Component/static | BLOCKED | Deploy reviewed testnet registry and run browser journey |
| 62 | QIE Testnet registry integration | Registry config | Intentionally absent; no testnet deployment was authorized. | QIE Testnet | Configuration | BLOCKED | Independent review, authorized deploy, verify address |
| 63 | Mainnet registry integration | Registry config | Intentionally absent and no mainnet broadcast occurred. | QIE Mainnet | Configuration | BLOCKED | Separate explicit authorization and release review |
| 64 | Passport verifier UI | `/passport` | Input/upload/network/empty/error states render; empty state is honest. | Registry/readiness schema | E2E; screenshot 07 | PASS | None |
| 65 | Hash/network/revocation classification | Passport engine | Verified, modified, missing, revoked, wrong-network, and unavailable states are unit-tested. | Registry engine | UNIT | PASS | None |
| 66 | Genuine on-chain passport verification | `/passport` | Cannot be exercised because no reviewed registry/commitment exists. | QIE registry | Configuration | BLOCKED | Publish an authorized testnet fixture and verify independently |
| 67 | Public passport detail/download/share | `/passport/[identifier]` | Route and controls exist; no genuine indexed passport is available. | Supabase + registry | BUILD/static | BLOCKED | Recheck with a genuine published record |
| 68 | Public directory/filtering | `/explore` public passport area/API | Returns only stored publications and an honest empty state; real data unavailable. | Supabase + registry | API/E2E unconfigured | BLOCKED | Recheck after genuine opt-in publication |
| 69 | Embeddable badge | `/api/badge/[identifier]` | Endpoint exists and fails closed; verified/revoked live badge unavailable. | Supabase + registry | BUILD/static | BLOCKED | Test against genuine active and revoked records |

## DriftGuard, CLI, CI, docs, and legal

| # | Feature | Route / control | Expected and actual behavior | Dependencies | Test / evidence | Status | Required fix |
|---:|---|---|---|---|---|---|---|
| 70 | DriftGuard upload comparison | `/compare` | Accepts source/deployment/on-chain reports and distinguishes changed, unchanged, and unavailable evidence. | Drift engine | E2E + UNIT; screenshot 05 | PASS | None |
| 71 | DriftGuard fresh scan | `/compare` | Calls the genuine read-only contract scan endpoint with validated result conversion. | QIE scan API | UNIT/static + QIE-LIVE | PASS | None |
| 72 | Drift export | `/compare` | Export control appears only after a comparison and emits JSON. | Blob/File API | E2E | PASS | None |
| 73 | CLI help/usage | `chainready --help` | Documents scan, verify, compare, ci and exit codes. | Node.js | CLI direct run | PASS | None |
| 74 | CLI scan/verify/compare | CLI | Reuses web report formats/scan API and preserves integrity/error exit semantics. | Node.js + API | CLI unit tests | PASS | None |
| 75 | CLI CI policy | CLI | Deterministic policy failures exit 1; unavailable/usage exits 2. | Node.js | CLI unit tests | PASS | None |
| 76 | GitHub Actions example | workflow | Uses Node 22, read-only checks, no keys or transactions. | GitHub Actions | YAML/static + CLI tests | PASS | None |
| 77 | Documentation page/anchors | `/docs` | Readiness rules, QIE networks, report integrity, API, and roadmap render. | Static content | E2E | PASS | None |
| 78 | Pricing honesty | `/pricing` | Available, configuration-dependent, and planned capabilities remain distinct; paid CTAs are not enabled. | Static content | E2E + STATIC | PASS | None |
| 79 | Security/privacy/terms | Legal routes | Data flows, local source handling, wallet scope, and limitations match implementation. | Static content | E2E + STATIC | PASS | None |
| 80 | Global 404/error states | not-found/global-error | Avoid false success and provide recovery navigation. | Next.js | BUILD + E2E routes | PASS | None |
| 81 | Dedicated onboarding wizard | Developer dashboard | No separate guided onboarding workflow exists. | — | Source inventory | NOT_IMPLEMENTED | Product decision for a later phase |
| 82 | Dashboard charts | Developer dashboard | Metrics and summaries exist; chart visualizations are not implemented. | — | Source inventory | NOT_IMPLEMENTED | Add only if product scope requires them |
| 83 | Foundry plugin | Developer tooling | Correctly disclosed as absent; Hardhat scripts and CLI are available. | — | Source/docs inspection | NOT_IMPLEMENTED | Later ecosystem phase |

## Totals

| PASS | FAIL | BLOCKED | NOT_IMPLEMENTED | Total |
|---:|---:|---:|---:|---:|
| 64 | 0 | 15 | 4 | 83 |

No FAIL entries remain after the verified Phase 8A fixes. BLOCKED does not mean passed: those features require external wallet, Supabase, or reviewed registry state that was unavailable and was not fabricated.
