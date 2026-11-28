# ChainReady Supabase Setup

ChainReady remains fully usable for public scans without Supabase. Supabase enables wallet-authenticated projects, scan history, public passport indexing, and shared multi-instance rate limiting.

## Before starting

- Use an account controlled by the eligible adult/team operator responsible for production infrastructure.
- Never paste a Supabase secret/service-role key, database password, wallet key, seed phrase, or rate-limit secret into chat, GitHub, frontend code, screenshots, or issue trackers.
- `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `RATE_LIMIT_HASH_SECRET` are server-only Vercel secrets. They must never use a `NEXT_PUBLIC_` prefix.
- Production payments and the proposed treasury remain disabled. Supabase setup does not authorize transfers.

## 1. Create the hosted project

1. Sign in at `https://supabase.com/dashboard`.
2. Create a new project named `chainready-production` in the closest suitable region.
3. Store the generated database password in the operator's password manager. Do not share it in chat.
4. In **Project Settings → API**, copy the project URL and the current server-side secret/service-role credential into the operator's password manager.

Creating the project may have plan/cost implications. Review the selected Supabase plan before confirming.

## 2. Apply migrations safely

Use the official CLI from the repository root. Do not edit the production schema manually after adopting migrations.

```powershell
npx supabase@latest login
npx supabase@latest link --project-ref YOUR_PROJECT_REF
npx supabase@latest migration list --remote
npx supabase@latest db push --dry-run --remote
npx supabase@latest db push --remote
```

Review the dry-run list before the final command. The expected migrations are:

1. `202611230001_phase4_wallet_dashboard.sql`
2. `202611230002_phase6_public_passports.sql`
3. `202611240003_phase8_hardening.sql`
4. `202611270004_shared_rate_limits.sql`
5. `202611280005_service_role_privileges.sql`

Do not use `--include-seed` in production. If the remote migration history differs, stop and reconcile it; do not use migration repair blindly.

## 3. Run database security checks

Run the pgTAP files in `supabase/tests/` against an isolated staging project first. Then manually verify with two different wallet accounts:

- Wallet A cannot read, update, or delete Wallet B's private projects/reports/settings.
- Anonymous clients cannot write private or public passport rows.
- Public passport reads expose only the intended published fields.
- Nonces expire and cannot be replayed.
- Logout invalidates the opaque session.
- The service-role credential never reaches browser bundles or network responses.
- The `chainready_rate_limits` table is inaccessible to `anon` and `authenticated`; only the service role can execute its RPC.

## 4. Configure Vercel

Create three Production secrets in Vercel Project Settings:

| Name | Value source |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Supabase server-side secret/service-role credential |
| `RATE_LIMIT_HASH_SECRET` | At least 32 random bytes generated and stored by the operator |

Also set `NEXT_PUBLIC_SITE_URL` to the genuine allocated HTTPS URL. Do not configure a registry address, payment mode, or treasury until their separate gates pass.

After saving variables, rebuild the deployment; public `NEXT_PUBLIC_*` values are embedded at build time.

## 5. Validate the deployment

1. Run `npm run production:check:cloud` in a secure operator environment with the production variable names present. Use the full scope only after a verified registry is configured.
2. Confirm `/api/auth/status` reports cloud configuration without returning secrets.
3. Test nonce issuance, signature verification, replay rejection, expiry, logout, project ownership, report storage, and deletion.
4. Send repeated scan requests and confirm `x-ratelimit-scope: shared` appears after the hosted migration is active.
5. Review Supabase logs for failures without logging wallet signatures, secrets, or full reports.

If any step fails, remove the Supabase variables from the Vercel deployment and return to the safe local/read-only mode.

