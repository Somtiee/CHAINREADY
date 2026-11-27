# ChainReady Mainnet Deployment

**Prepared:** November 27, 2026  
**Release state:** deployment package prepared; no QIE transaction and no Vercel deployment performed  
**Gate:** **NO-GO for Mainnet registry writes; CONDITIONAL GO for the approved read-only beta**

## Production record

| Item | Verified value |
| --- | --- |
| Intended live URL | `https://chainready.vercel.app` — returned HTTP 404 after the GitHub push |
| Actual allocated Vercel URL | Unavailable; no authenticated Vercel project is linked |
| Repository URL | `https://github.com/Somtiee/CHAINREADY` |
| Initial release commit | `a69bc37f7528ad6d77b2004bf5e3441633c2a8bb` |
| QIE network | Mainnet, chain ID `1990` |
| RPC | `https://rpc1mainnet.qie.digital` |
| Explorer | `https://mainnet.qie.digital` |
| Registry address | **NOT DEPLOYED** |
| Deployment transaction | **NOT BROADCAST** |
| Verified source link | **NOT AVAILABLE** |
| Supabase production project | **NOT CONFIGURED** |
| Production payments | **DISABLED** |

Never replace these values with placeholders that look real. Record an address, transaction, URL, or verification link only after independently observing it.

## Prepared configuration

- `vercel.json` selects the official Next.js framework preset. `package.json` pins the supported Node `22.x` line.
- `.vercelignore` excludes environment files, generated deployment records, contract artifacts, tests, and screenshot evidence from deployment uploads.
- `hardhat.config.ts` defines QIE Mainnet separately from Testnet and accepts only `QIE_MAINNET_DEPLOYER_KEY` for Mainnet.
- `scripts/check-production-env.mjs` enforces either the approved read-only scope or the future full scope. The read-only scope rejects registry, Supabase, and payment configuration.
- Mainnet estimation, deployment, verification-bundle, and explorer-status scripts are prepared. The deployment script requires chain ID 1990, a dedicated key, sufficient balance, and two explicit operator gates before it can broadcast.
- Existing Supabase migrations remain ordered under `supabase/migrations/`; no hosted database was linked or modified.

## Point-in-time gas estimate

On November 27, 2026, the read-only QIE Mainnet RPC estimate returned:

| Measurement | Result |
| --- | ---: |
| Estimated deployment gas | 620,678 |
| 20% buffered gas limit | 744,814 |
| Observed gas price | 1.125 gwei |
| Estimated cost | 0.00069826275 QIE |
| Buffered cost at observed price | 0.00083791575 QIE |

This is not a quote or spending authorization. Gas price, bytecode, and RPC behavior can change; rerun `npm run contracts:estimate:qie-mainnet` immediately before any approved deployment.

## Approved read-only beta procedure

This is the only currently approved public scope.

1. Restore the intended Git repository and review the full tracked diff and secret scan.
2. Use Node 22, then run `npm ci`, lint, typecheck, unit tests, contract tests, Playwright, and the production build.
3. Configure only `NEXT_PUBLIC_SITE_URL`, plus optional public QIE RPC overrides. Leave Supabase, registry, deployer, payment, and treasury values unset.
4. Run `npm run production:check:read-only`; any failure blocks deployment.
5. Link the correct Vercel project through an authenticated adult operator workflow. Confirm Node 22 in Project Settings and preview first.
6. Verify preview security headers, CSP, robots, sitemap, legal links, responsive navigation, live QIE reads, and unavailable write states.
7. Only after preview evidence passes, promote that exact deployment to production and record the genuine allocated URL here.

The official Vercel documentation says framework settings are normally auto-detected and environment variables are managed per deployment environment. Do not place secrets in `NEXT_PUBLIC_*` variables or commit `.vercel`/environment files.

## Full Mainnet registry procedure — blocked

Do not run the broadcast step until every checkbox in `.github/RELEASE_CHECKLIST.md` is complete and the user gives explicit approval for the estimated cost. Because current Hackathon terms require participants to be at least 18, the submission, deployment wallet, prize wallet, and funds-related steps must be performed by an eligible authorized adult/team member.

1. Independently review `ChainReadyRegistry.sol`.
2. Deploy and verify the same artifact on QIE Testnet; complete publish/update/revoke soak tests.
3. Rerun all gates on the exact Git release commit under Node 22.
4. Run `npm run contracts:estimate:qie-mainnet` and capture the fresh estimate.
5. The adult operator sets the dedicated secret and both confirmation gates in a local, uncommitted environment. Never paste a key or seed phrase into chat, source, CI, or Vercel.
6. Only after a separate explicit authorization, run `npm run contracts:deploy:qie-mainnet`.
7. Compare the confirmed runtime bytecode and prepare the compiler input with `CHAINREADY_REGISTRY_ADDRESS=... npm run contracts:prepare-verification:qie-mainnet`.
8. Upload the generated standard JSON input through the official QIE explorer verification form. The project intentionally does not assume an undocumented explorer submission API.
9. Run `npm run contracts:check-verification:qie-mainnet`. A partial or unavailable result is not success.
10. Record the genuine address, transaction hash, verified source link, deployer, block, and gas used. Only then set `NEXT_PUBLIC_CHAINREADY_REGISTRY_MAINNET_ADDRESS` and rebuild.

## Supabase production migrations — blocked

No Supabase credentials or project link exist here, so no migration was applied. For a future authorized project:

1. Review the intended project and backup/rollback plan.
2. Authenticate locally, then link the exact project reference.
3. Run `supabase migration list --remote` and `supabase db push --dry-run --remote`.
4. Apply only the reviewed migrations with `supabase db push --remote`; do not include development seed data.
5. Run the pgTAP/RLS suite and two-wallet ownership, replay, expiry, deletion, and public-read/private-write tests.
6. Add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` as server-only Vercel secrets only after those checks pass.

## Final production tests

The Phase 9 local gate passed: lint, typecheck, 103 unit/API tests, 22 contract tests, a 35-route production build, 24 Playwright checks, and the dependency audit. Two unit tests and 18 Playwright project/viewport combinations were intentionally skipped by their existing opt-in/project rules. Hosted checks remain blocked until a real preview exists: CDN headers, production QIE scan, injected-wallet connection, HTTPS signature authentication, cloud ownership, registry publication/verification, DriftGuard export, and the responsive matrix on the final origin.

## Known limitations

- Mainnet registry is not independently reviewed, deployed, or verified.
- No Vercel or Supabase account is authenticated in this workspace.
- Shared/global rate limiting and production observability are not implemented.
- Shared rate-limiting code and migration are prepared, but remain per-instance until the hosted Supabase migration and server-only HMAC secret are configured. Production observability is not implemented.
- Production payments and treasury transfers remain code-disabled.
- The requested Vercel hostname could not be verified from this environment and must not be presented as live.
- The repository now has an initial reviewed commit and GitHub remote. Hosted GitHub Actions results remain pending.

