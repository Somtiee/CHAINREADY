# ChainReady Final Security Review

**Status:** Acceptable for the limited read-only beta; not approved for full production/Mainnet writes

## Confirmed controls

- Full Solidity source analysis remains browser-local; source is not accepted by server routes.
- Application URLs are metadata and are never server-fetched.
- GitHub input is restricted to public canonical repositories; response sizes and deadlines are bounded.
- Authentication uses expiring one-time nonces, server verification, atomic consumption, opaque HttpOnly `SameSite=Strict` sessions, origin checks, and hashed tokens.
- Owner-scoped server operations ignore client-supplied ownership.
- Registry commitments are publisher-scoped; duplicates, unauthorized updates/revocations, invalid hashes, and repeat revocation are tested.
- Passport indexing verifies the successful receipt, exact registry, matching event, report hash, publisher, and current commitment.
- Payment production mode does not exist. Local transfer execution is hardcoded to chain 31337 and exact `MockQUSDC.transfer`; token approvals are absent.
- Payment verification requires chain, receipt success, sender, direct token call, token event origin, treasury, exact amount, confirmations, and unused hash.
- CSP, HSTS, clickjacking, MIME sniffing, referrer, permissions, and COOP headers passed browser checks.
- `npm audit` reports 0 known advisories. Secret scan found no committed live secret value.

## Open production risks

| Severity | Finding | Required action |
|---|---|---|
| Major | Supabase migrations/RLS have not run against the intended project. | Provision staging DB, apply migrations, run pgTAP and cross-wallet isolation. |
| Major | Registry is unaudited and not deployed/soaked on QIE Testnet. | Independent review, authorized Testnet deployment, verification, and soak before Mainnet consideration. |
| Major | Rate limiting is in-memory per instance. | Add a shared edge/datastore limiter before broad public exposure. |
| Major | Real wallet auth/publication rejection and confirmation have not been exercised. | Test with an approved injected wallet in staging; no live funds. |
| Major | Production payment reconciliation, durable idempotency, treasury, and legal/accounting review do not exist. | Keep production payments disabled. |
| Minor | CSP still permits inline scripts/styles for current Next.js partial prerendering. | Reassess nonce-based CSP when framework support permits. |
| Minor | CDN/proxy header behavior is unverified. | Validate exact headers on the final HTTPS staging origin. |
| Release | Node 25.3.0 is unsupported by Hardhat. | Run the release workflow on Node 22 LTS. |
| Release | `.git` metadata is absent. | Restore/initialize the intended repository and review tracked artifacts/secrets before deployment. |

## Secrets and production defaults

- `.env.example` contains placeholders only; no `.env.local` was present.
- Supabase secrets and deployer keys are server-only and not exposed through `NEXT_PUBLIC_*`.
- Registry addresses default to unset; publication fails closed.
- Treasury defaults to unset; production support transfer is disabled in code.
- The Testnet deployment script requires the correct network, an explicit confirmation variable, and a server-only deployer key.

## Security decision

No unresolved critical security defect was found in the approved read-only beta scope. Full write-enabled production remains blocked by external configuration, independent review, and operational controls—not by fabricated PASS claims.
