# ChainReady GitHub Release Checklist

## Release identity

- [x] Intended Git repository restored at `https://github.com/Somtiee/CHAINREADY`.
- [x] Initial release commit `a69bc37f7528ad6d77b2004bf5e3441633c2a8bb` recorded and pushed.
- [ ] Node 22 CI passes from a clean `npm ci` install.
- [ ] Secret scan and ignored-file review pass.
- [ ] Eligible authorized adult/team member owns submission and funds-related operations.

## Read-only beta

- [ ] `npm run production:check:read-only` passes with registry, Supabase, and payment values absent.
- [ ] Lint, typecheck, unit/API tests, contract tests, Playwright, and build pass.
- [x] Vercel production uses the intended project/domain.
- [x] Security headers/CSP, robots, sitemap, legal links, and not-an-audit labels pass on production.
- [x] Real QIE Mainnet reads pass on production; outage states remain covered by automated tests.
- [ ] Scanner, report export/verification, DriftGuard, CLI, and responsive navigation pass.
- [x] Genuine production URL is recorded in `docs/MAINNET_DEPLOYMENT.md`.

## Registry activation — currently blocked

- [ ] Independent registry review complete with no unresolved critical/high issue.
- [ ] Testnet deployment verified and soak-tested for publish/update/revoke.
- [ ] Mainnet deployment plan, dedicated signer, recovery, and cost approved.
- [ ] Fresh gas estimate captured and explicitly approved.
- [ ] Genuine Mainnet deployment transaction confirmed.
- [ ] Runtime bytecode matches the reviewed artifact.
- [ ] Explorer reports full source verification.
- [ ] Genuine address/transaction/verification link recorded.
- [ ] Browser publish, receipt validation, public index, revoke, and independent verification pass.

## Cloud activation — partially complete

- [x] Supabase project reference and environment target reviewed.
- [x] Migration list and dry run reviewed before apply.
- [x] All migrations through `202611280005` applied in order without seed data.
- [ ] pgTAP/RLS and two-wallet isolation tests pass.
- [ ] Nonce replay/expiry, secure session, logout, deletion, and export pass on HTTPS.
- [ ] Service-role credential is server-only and rotated after setup if exposed.

## Release publication

- [ ] Public claims match the enabled scope; no placeholder URL, transaction, address, or customer data.
- [ ] Known limitations and integrity-not-audit disclaimer are visible.
- [ ] GitHub release notes use `docs/LAUNCH_NOTES.md` and link the exact release commit.
- [ ] Rollback owner and incident contact are assigned.

