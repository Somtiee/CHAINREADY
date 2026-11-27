# ChainReady Final Deployment Gate

**Decision:** **CONDITIONAL GO**  
**Approved scope:** account-free, read-only/local-first public beta  
**Not approved:** unrestricted production/Mainnet writes, cloud persistence, registry publication, public indexing, or payments

## Conditions for the approved beta

1. Deploy with Supabase credentials, registry addresses, payment mode, and treasury unset.
2. Retain developer-preview, not-an-audit, evidence-scope, unavailable-feature, and sample-data labels.
3. Use Node 22 LTS for clean install, build, and tests.
4. Verify security headers and route behavior on the final HTTPS staging/CDN origin.
5. Add a shared rate limiter or constrain initial exposure until one is present.
6. Restore/initialize the intended Git repository and review the tracked-file diff, lockfile, ignored artifacts, and secret scan.
7. Ensure an eligible authorized adult/team member handles Hackathon submission and any wallet or prize action because the current terms require age 18+.

## Features that must remain disabled

- Wallet-authenticated Supabase persistence and account settings writes.
- QIE registry publish/update/revoke buttons unless a reviewed address is configured.
- Hosted public passport indexing and badges without genuine publication evidence.
- Production QUSDC support transfers, treasury crediting, checkout, subscriptions, and entitlements.

## Gate to full production

Full production/Mainnet remains NO-GO until:

- Supabase migrations and pgTAP/RLS isolation pass on staging and production-like infrastructure;
- wallet nonce, replay, expiry, session, logout, ownership, and deletion pass on HTTPS staging;
- `ChainReadyRegistry.sol` receives independent review, is deployed/verified on QIE Testnet with authorization, and completes publication/update/revocation soak tests;
- a separate Mainnet key-management and deployment review is approved;
- shared rate limiting and observability are operational;
- CDN security headers/CSP are verified;
- production payments remain disabled or receive a separate adult operator, treasury, legal/accounting, reconciliation, and security approval; and
- the complete Phase 8D gate is rerun on the release commit under Node 22.

## Exact next steps for Prompt 9

1. Create/restore the Git repository and establish a Node 22 CI release workflow that runs every current gate.
2. Deploy the approved read-only build to a staging URL with all optional write/payment variables absent.
3. Re-run Playwright and verify headers, CSP, robots, sitemap, legal links, and live QIE reads on staging.
4. Provision a staging Supabase project, apply migrations in order, run pgTAP, and perform two-wallet ownership/replay tests.
5. Commission an independent registry review; only then request explicit authorization for QIE Testnet deployment and wallet-flow testing.
6. Keep Mainnet registry/payment/treasury work out of scope until all preceding evidence is complete and an eligible authorized adult operator is responsible for any wallet or funds.
