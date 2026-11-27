# Phase 8A Security Findings

## Fixed

### P8A-S01 — Untrusted cloud report integrity (P1)

The cloud report API validated only the outer object and accepted the client’s score. Phase 8A now recomputes report integrity and scoring before persistence. This prevents authenticated users from creating misleading saved readiness records through the API.

## Verified controls

- Full Solidity source analysis remains browser-local; short report evidence is disclosed.
- User application URLs are validated as metadata and are never fetched server-side.
- GitHub input is restricted to public `github.com/{owner}/{repo}`; responses have time and size limits; repository code is not executed.
- Wallet authentication uses expiring random nonces, server-side signature verification, atomic nonce consumption, HttpOnly SameSite=Strict sessions, origin checks, and replay tests.
- Project/report ownership is derived from the authenticated session and included in every service-role database filter.
- Report bodies, files, API JSON, addresses, identifiers, and GitHub payloads have explicit bounds and schema validation.
- QIE evidence does not treat missing RPC/explorer/ABI data as PASS.
- Public scan/auth/passport routes have best-effort per-instance limits.
- Passport indexing requires authenticated publisher equality, canonical hash equality, a successful matching registry receipt event, and the current commitment.
- The registry local suite covers duplicate releases, publisher permissions, invalid hashes, updates, and revocation.
- CSP, HSTS, clickjacking, MIME-sniffing, referrer, permissions, and COOP headers are browser-tested.
- `npm audit --json` reports 0 current advisories.

## Open risks and blocked validation

| Severity | Finding | Status / mitigation |
|---|---|---|
| High release risk | Registry contract has no independent audit or QIE Testnet soak. | Keep all registry addresses unset and publication disabled. |
| High release risk | Supabase migrations/RLS were not executed against a live project. | Do not enable cloud/public features until migration and pgTAP isolation pass. |
| Medium | In-memory rate limits are per process and not globally authoritative. | Add an edge/datastore limiter before broad production exposure. |
| Medium | Real wallet connect/switch/rejection/session behavior was not exercised. | Run on final HTTPS origin with approved injected wallets and Testnet only. |
| Medium | CSP currently permits inline script/style behavior required by the present Next.js setup. | Continue avoiding unsafe HTML; reassess nonce CSP with deployment architecture. |
| Low | Audit host uses unsupported Node 25 for Hardhat. | Run release CI and contract tooling on documented Node 22 LTS. |

No private key, seed phrase, real fund transfer, external contract deployment, or mainnet write was used.
