# ChainReady Bug Report

**Restored:** November 27, 2026 during Phase 8D  
**Scope:** confirmed defects from Phases 8A–8D

The Phase 8A request required this file, but it was absent when Phase 8D began. That missing deliverable is itself recorded below. Historical fixes are retained so future reviews can check for regression.

| ID | Priority | Defect | Resolution | Regression evidence |
|---|---|---|---|---|
| CR-001 | P0 | Release Passport update/revoke frontend events did not exactly match the Solidity ABI. | Corrected ABI and publication validation. | Registry unit tests and 22/22 Hardhat tests pass. |
| CR-002 | P0 | Cloud report persistence accepted client report integrity without full recomputation. | Added schema, canonical hash, and score recomputation. | Account report API regression tests pass. |
| CR-003 | P1 | Browser report downloads could be revoked before Chrome completed them. | Delayed object-URL cleanup and shared the downloader with DriftGuard. | Phase 8D report and comparison downloads pass. |
| CR-004 | P1 | Passport publication identifiers could change after submission. | Freeze identifiers and prevent duplicate post-confirmation publication. | Component/static review and contract tests pass. |
| CR-005 | P1 | Cloud database failure could be reported as authentication failure. | Distinguish 401 from persistence 503. | API tests pass; unconfigured UI fails closed. |
| CR-006 | P2 | Stale marketing/legal text described shipped features as planned or implied unsupported behavior. | Reconciled FAQ, pricing, security, privacy, terms, and docs. | Route/claim inspection and Playwright pass. |
| CR-007 | P2 | Mobile horizontal overflow and wide pricing comparison. | Added responsive containment and stacked mobile pricing cards. | Eight-width Phase 8D matrix passes. |
| CR-008 | P2 | Phase 8C payment history lacked direct persistence/duplicate regression coverage. | Added four local-history tests. | `history.test.ts` 4/4 and full suite pass. |
| CR-009 | P3 | Required `docs/audit/BUG_REPORT.md` was missing. | Restored this consolidated report. | File present in Phase 8D deliverables. |

## Open confirmed defects

No reproducible application defect remains from the Phase 8D regression. Configuration-dependent and unimplemented features remain explicitly BLOCKED or NOT_IMPLEMENTED in `docs/FINAL_FEATURE_MATRIX.md`; they are not counted as fixed or passed.

## Operational limitations, not closed defects

- Live Supabase/RLS behavior has not been exercised because no database is configured.
- A real injected-wallet authentication/publication/payment journey was unavailable.
- No reviewed QIE registry is deployed on Testnet or Mainnet.
- Production support payments, treasury crediting, checkout, and subscriptions are disabled.
- The workspace has no `.git` metadata, so tracked-file cleanliness and history cannot be verified.
