<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ChainReady — Agent and Contributor Guide

## 1. Product

**ChainReady** is a QIE-native deployment readiness and verification platform.

- Tagline: **Ship with confidence. Prove your readiness.**
- Audience: Solidity developers and small teams deploying to QIE Mainnet or Testnet.
- Hackathon track: **Developer Infrastructure & Tooling**.
- Core loop: scan source → understand risks → seal a report → save/compare → verify integrity.
- Phase 1 is free, local-first, and account-free.

The product must never imply that a static scan is a security audit. Every report carries a disclaimer, and the UI labels the demo report as sample data.

## 2. Non-negotiable principles

1. **Never present fake data as a genuine result.** Demo/sample content must be labeled. Planned features must be marked “Planned” with a phase.
2. **Source stays local.** The full Solidity file must not be uploaded, logged, or persisted by ChainReady. Reports may contain short evidence snippets; disclose that.
3. **No false authenticity.** Local SHA-256 seals are unkeyed. A verified Release Passport proves only that a wallet published a matching commitment; it does not prove source authorship, audit status, or safety.
4. **No silent scope expansion.** If a feature is not implemented, disable or label it; do not wire a button to a fake success state.
5. **No custody.** Phase 4 permits authentication signatures. Phase 5 permits explicit `ChainReadyRegistry` publish/update/revoke transactions. Phase 8C permits only an explicit exact-amount mock-token transfer on local Hardhat chain 31337. Production token transfers and all token approvals remain disabled until a separate reviewed release.
6. **Free/local by default.** Do not add paid services or required credentials for Phase 1 functionality.
7. **Accessibility and responsiveness are part of done.** Keyboard access, visible focus, labels, and mobile layouts are required.
8. **Keep the architecture simple.** Reuse shared logic; avoid duplicating analyzer, scoring, or storage rules in components.

## 3. Stack and versions

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.4.6, App Router, Turbopack, Cache Components |
| Language | TypeScript 5, strict |
| UI | React 19, Tailwind CSS 4, shadcn-style Radix primitives, Lucide icons |
| Theme | `next-themes`, class strategy, light/dark/system |
| Web3 | Viem 2.58, Wagmi 2.19 (injected connector only), TanStack Query |
| Validation | Zod 4 |
| Unit tests | Vitest 5, Testing Library, jsdom |
| Contracts | Solidity 0.8.24, Hardhat 2.29, ethers 6, chai |
| Hosting | Vercel-compatible Next.js deployment |
| Database/auth | Optional Supabase persistence; server-verified wallet signatures and opaque HttpOnly sessions |

Important constraints:

- **Next.js 16 Cache Components is enabled.** Do not use `export const dynamic`. Use `await connection()` before request-time work in route handlers, and wrap `searchParams` consumers in `<Suspense>`.
- **Lucide v1 removed brand icons.** Do not import `Github`, `Twitter`, `Linkedin`, etc. Use generic icons or text.
- Node 22 LTS is recommended. Hardhat warns on Node 25.
- `size-4.5` is not a valid default utility; use `size-4` or an arbitrary value only if truly needed.

## 4. Repository map

```text
src/app/(site)/          Marketing, scan, verify, compare, explore, network, docs, pricing, legal
src/app/(app)/app/       Workspace shell (local-only in Phase 1; no authentication)
src/app/api/network/     Public QIE RPC health endpoint
src/app/api/contract/    Public, rate-limited read-only contract scan endpoint
src/components/          Feature components grouped by domain, plus common/ and ui/
src/lib/readiness/       Types, scoring, 26-rule analyzer, demo report, sealing, verification, compare
src/lib/onchain/         On-chain scan types, address validation, and scan aggregation
src/lib/qie/             RPC/explorer clients, cache, and request budget
src/lib/workspace/       localStorage schema/store/selectors/hook
src/lib/qie.ts           Canonical QIE constants
src/lib/wagmi.ts         QIE wallet and RPC config
src/lib/passport/        RFC 8785 hashing and registry ABI/config
contracts/               Historical scaffold plus Phase 5 ChainReadyRegistry
test/                    Hardhat tests
docs/                    Project plan and progress
```

Canonical content:

- Product rules and full rule table: `src/app/(site)/docs/page.tsx`
- Analyzer: `src/lib/readiness/analyze.ts`
- Scoring: `src/lib/readiness/score.ts`
- Sealing/verification: `src/lib/readiness/report.ts`
- Comparison: `src/lib/readiness/compare.ts`
- Workspace: `src/lib/workspace/store.ts`
- QIE facts: `src/lib/qie.ts`

## 5. Phase 1 status (shipped)

- Landing page with interactive sample report, features, how-it-works, developer tools, QIE section, pricing preview, FAQ, footer.
- `/scan`: file upload/paste, 26-rule static analysis, seal, save, download, verification handoff.
- `/verify`: schema/hash/timestamp/score verification with explicit authenticity warning.
- `/app` and `/app/projects`: local workspace, metrics, report history, search, delete.
- `/compare`: report-level regressions, resolved, still open, added, removed, score/category deltas.
- `/network`: live server-side QIE RPC checks and read-only wallet balance.
- `/explore`: address validation and official explorer lookup; recon marked Phase 2.
- `/docs`, `/pricing`, `/security`, `/privacy`, `/terms`.
- Light/dark/system theme, responsive navigation, sitemap, robots, manifest, original icon/logo.
- Hardhat registry scaffold + tests. **Not deployed and not connected to the app.**
- 26 analyzer rules, 20 Vitest tests, 11 Hardhat tests.

## 5.1 Phase 2 status (shipped)

- `/scan` has separate local source and read-only on-chain modes.
- `/api/contract/scan` validates a QIE network and public address, then performs twelve bounded RPC/explorer checks without a wallet.
- Runtime bytecode/hash, explorer verification/ABI, deployment evidence, ERC-20 metadata, EIP-1967 slots, basic privilege signals, official-token matching, and RPC evidence are implemented.
- `/network` probes documented RPC fallbacks and explorer reachability.
- Missing or unavailable evidence is `unknown`, never a pass.
- Phase 2 adds 27 Vitest tests; the full suite is 47 unit tests plus 11 Hardhat tests.

## 6. Security requirements

- **Source handling:** never send full source to an API route, analytics service, or log. Analysis runs in the browser. Any future server-side analysis needs an explicit privacy review and disclosure.
- **Report evidence:** reports contain short source snippets. Treat them as sensitive in local storage and downloads.
- **Storage:** `localStorage` key `chainready.workspace.v1`; validate every read with the Zod schema; cap 20 reports per project. Never store private keys, seed phrases, or full source.
- **Wallet:** injected QIE/EVM connector. `signMessage` is restricted to Phase 4 authentication. `writeContract` is restricted to explicit Phase 5 registry calls and the Phase 8C exact-amount `MockQUSDC.transfer` path on local chain 31337. No production token approvals/transfers, generic sends, or arbitrary signing.
- **API:** `/api/network/status` and `/api/contract/scan` are public and unauthenticated. The health route receives no user data. The scan route receives only a selected network and public contract address. Keep input/response limits, timeouts, `no-store`, chain-ID validation, rate limits, request budgets, and honest error states.
- **Secrets:** only `NEXT_PUBLIC_*` values may reach the browser. `QIE_DEPLOYER_KEY` is reserved for future local deployment scripts and must never be exposed.
- **Verification honesty:** keep the “Authenticity scope” warning until real signatures/attestations exist.
- **XSS:** avoid `dangerouslySetInnerHTML`; source snippets must render as text. Any markdown/HTML rendering requires sanitization.
- **Dependencies:** do not run `npm audit fix --force`; it breaks the Wagmi/Hardhat trees. Review upgrades deliberately.
- **No fake claims:** legal pages, pricing, roadmap, and security pages must match the actual implementation.

## 7. Ten-phase roadmap

| Phase | Name | Scope | Exit criteria |
| --- | --- | --- | --- |
| 1 | Foundation and static readiness | Landing, scanner, 26 rules, scoring, sealed reports, local workspace, verification, compare, QIE health, docs, legal pages, registry scaffold | `lint`, `typecheck`, unit tests, Hardhat tests, and production build pass; sample data labeled; no fake functionality |
| 2 | On-chain reconnaissance | Fetch QIE bytecode, detect proxies/standards, read explorer verification status, show contract metadata; still read-only | Live contract checks are real, rate-limited, cached, and clearly separate from source analysis |
| 3 | GitHub validation and release readiness | Public repository metadata, six-category scoring, reusable reports, JSON/print/rescan; no repository code execution | Mandatory evidence gates Ready; GitHub failures and report generation tested |
| 4 | Wallet authentication and developer dashboard | QIE/EVM connection, server-verified one-time signature authentication, optional Supabase persistence, owned projects/reports, settings | Replay/expiry and ownership isolation tested; public tools remain account-free; unconfigured cloud is honest |
| 5 | On-chain Release Passport | RFC 8785 report commitments, publisher-scoped registry, publish/update/revoke, independent QIE verification | Local deployment/tests pass; no fake transaction state; QIE writes require explicit approval and configured verified registry |
| 6 | Public discovery | Opt-in public project profiles, verified QIE contracts, search/filter, share pages | Only explicitly published data is public; no source leakage; SEO and moderation handled |
| 7 | DriftGuard, CLI, and GitHub Actions | Manual deployment drift comparison, read-only CLI, deterministic CI gates, example keyless workflow | Comparison and exit-code tests pass; unavailable evidence is non-success; CI never receives keys or submits transactions |
| 8 | Policy gates | Custom thresholds, required checks, waivers with expiry, approvals, audit logs | Policies block or allow deployments deterministically; every exception is attributable |
| 9 | Ecosystem integrations | Hardhat/Foundry plugins, QIE dApp and explorer integrations, public API/webhooks | Integrations are versioned, documented, and tested against QIE Testnet |
| 10 | Production hardening | Observability, rate limits, CSP, pen test, backups, incident response, SLA, compliance | Security review complete; SLOs measured; recovery and disclosure procedures exercised |

Do not start a later phase before the current phase’s exit criteria are met. Update `docs/PROGRESS.md` when a phase gate passes.

## 8. Validation gates

Run before claiming work is done:

```bash
npm run lint
npm run typecheck
npm run test
npm run contracts:compile
npm run contracts:test
npm run build
```

- Unit tests live in `src/**/*.test.ts(x)` and use Vitest.
- Contract tests live in `test/**/*.ts` and use Hardhat with `tsconfig.hardhat.json`.
- The production build must prerender without unstable time/random values. Use constants or `connection()` as appropriate.
- If a route reads `searchParams`, wrap the consumer in `<Suspense>`.

## 9. Coding conventions

- Prefer server components; add `"use client"` only for state, browser APIs, or Wagmi hooks.
- Use the existing design tokens (`bg-background`, `text-muted-foreground`, `border-border`, `text-brand-strong`, etc.) instead of raw Tailwind colors.
- Reuse `PageHeader`, `Badge`, `Button`, `Card`, `Alert`, `EmptyState`, `ScoreGauge`, `HashDisplay`, `FindingCard`, `CodeBlock`, and `LegalShell`.
- Keep analyzer logic pure and testable; do not put rule logic in React components.
- Validate external or persisted data with Zod before use.
- Format with the repo’s existing style (double quotes, semicolons, 2-space indent, Tailwind class ordering as written).
- Never commit `.env.local`, deployer keys, artifacts, or `.hardhat`.
- Preserve the Next.js agent block at the top of this file.

## 10. What not to do

- Do not add fake scans, fake customers, fake testimonials, fake logos, or fake metrics.
- Do not claim SOC 2, an audit, an SLA, or on-chain verification.
- Do not enable Pro/Team checkout or recurring billing buttons.
- Do not deploy `ReadinessRegistry` or wire it to the UI as part of Phase 1 cleanup.
- Do not replace local-first storage with a database without implementing Phase 3 properly.
- Do not introduce a required paid API key for core functionality.
- Do not remove the “Phase 1”, “Sample data”, or authenticity warnings to make the product look more finished.

## 11. Documentation to update

When behavior changes, update the relevant sources in the same change:

- `README.md` — setup, features, scripts, limitations.
- `docs/PROJECT_PLAN.md` — scope and roadmap.
- `docs/PROGRESS.md` — completed work, validation results, known issues.
- `src/app/(site)/docs/page.tsx` — user-facing rules, scoring, API, roadmap.
- `src/app/(site)/pricing/page.tsx` — live vs planned capabilities.
- `/security`, `/privacy`, `/terms` — only if data flows, wallet scope, or legal posture change.
- `.env.example` — whenever an environment variable is added or removed.
