# ChainReady Mainnet Deployment

**Prepared:** November 28, 2026  
**Release state:** public Vercel deployment and hosted Supabase configuration verified; no QIE registry transaction performed  
**Gate:** **NO-GO for Mainnet registry writes; CONDITIONAL GO for the approved read-only beta**

## Production record

| Item | Verified value |
| --- | --- |
| Intended live URL | `https://chainready.vercel.app` — verified HTTP 200 on November 28, 2026 |
| Actual allocated Vercel URL | `https://chainready.vercel.app` |
| Repository URL | `https://github.com/Somtiee/CHAINREADY` |
| Initial release commit | `a69bc37f7528ad6d77b2004bf5e3441633c2a8bb` |
| QIE network | Mainnet, chain ID `1990` |
| RPC | `https://rpc1mainnet.qie.digital` |
| Explorer | `https://mainnet.qie.digital` |
| Registry address | **NOT DEPLOYED** |
| Deployment transaction | **NOT BROADCAST** |
| Verified source link | **NOT AVAILABLE** |
| Supabase production project | `tbdyefxqbxulhvjosabk` — migrations through `202611280005` applied |
| Production payments | **DISABLED** |

Never replace these values with placeholders that look real. Record an address, transaction, URL, or verification link only after independently observing it.

## Prepared configuration

- `vercel.json` selects the official Next.js framework preset. `package.json` pins the supported Node `22.x` line.
- `.vercelignore` excludes environment files, generated deployment records, contract artifacts, tests, and screenshot evidence from deployment uploads.
- `hardhat.config.ts` defines QIE Mainnet separately from Testnet and accepts only `QIE_MAINNET_DEPLOYER_KEY` for Mainnet.
- `scripts/check-production-env.mjs` enforces approved deployment scopes and rejects unsafe payment or registry defaults.
- Mainnet estimation, deployment, verification-bundle, and explorer-status scripts are prepared. The deployment script requires chain ID 1990, a dedicated key, sufficient balance, and two explicit operator gates before it can broadcast.
- Supabase migrations remain ordered under `supabase/migrations/`; the production project was linked and migrations through `202611280005_service_role_privileges.sql` were applied after a reviewed dry run.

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
3. Configure `NEXT_PUBLIC_SITE_URL`, optional public QIE RPC overrides, and the reviewed server-only Supabase values. Leave registry, deployer, payment, and treasury values unset.
4. Run the applicable production preflight; any failure blocks deployment.
5. Confirm Node 22 in Vercel Project Settings and preview first.
6. Verify preview security headers, CSP, robots, sitemap, legal links, responsive navigation, live QIE reads, Supabase health, and unavailable registry/payment states.
7. Promote only the verified deployment to production and record the genuine allocated URL here.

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

## Supabase production migrations — applied, isolation validation pending

The production project `tbdyefxqbxulhvjosabk` is linked. A remote migration dry run identified only `202611280005_service_role_privileges.sql`, and that migration was applied without seed data. Live checks then returned HTTP 200 from `/api/auth/status` and `/api/passports`; the latter returned an honest empty list. The contract-scan endpoint also reported the shared rate-limit scope.

The pgTAP/RLS suite, two-wallet ownership isolation, nonce replay/expiry, deletion, and full HTTPS wallet-authentication journey still require an eligible test operator with two injected wallets. These untested controls are not marked PASS.

## Final production tests

The Phase 9 local gate passed lint, typecheck, unit/API tests, contract tests, the production build, and Playwright checks. Live verification on November 28 confirmed the production origin, security headers, robots/sitemap origin, QIE chain ID 1990, a genuine QUSDC contract scan, shared rate limiting, and Supabase public-passport reads. The current dependency audit has high-severity transitive findings and therefore remains a release blocker. Injected-wallet authentication, two-wallet cloud isolation, registry publication/verification, and a complete final-origin responsive matrix remain pending.

## Known limitations

- Mainnet registry is not independently reviewed, deployed, or verified.
- Vercel and Supabase are configured, but production wallet authentication and two-wallet RLS isolation have not been exercised end to end.
- Shared rate limiting is operational; production observability and alerting are not implemented.
- Production payments and treasury transfers remain code-disabled.
- The production hostname is verified, but the current GitHub Actions dependency-audit gate fails on transitive high-severity advisories that require deliberate dependency upgrades.

