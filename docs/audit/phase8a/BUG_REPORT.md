# Phase 8A Bug Report

**Open confirmed product defects after retest:** 0  
**Fixed in Phase 8A:** 5  
**External/configuration blockers:** tracked in the feature matrix and release checklist, not misclassified as bugs.

| ID | Priority | Defect | Evidence | Fix | Retest |
|---|---|---|---|---|---|
| P8A-001 | P1 | Authenticated cloud report creation trusted a client-supplied report body and score. A modified or internally inconsistent report could have been stored and displayed as readiness history. | Route inspection and new forged-score API regression test. | Source reports now pass full schema/hash/score verification. Deployment reports now pass schema, canonical hash, score, coverage, recommendation, and category recomputation before insert. | PASS — `src/app/api/account/reports/route.test.ts` |
| P8A-002 | P2 | Cloud projects/reports/settings GET handlers converted all persistence failures into HTTP 401, hiding service outages as authentication errors. | Exception-path inspection. | Only `UNAUTHENTICATED` maps to 401; persistence errors map to 503. | PASS — typecheck/API review |
| P8A-003 | P2 | Landing developer copy still claimed the shipped CLI and GitHub workflow were planned/unimplemented. | Production browser audit. | Copy now describes shipped scan/verify/compare/CI commands and separately discloses the absent Foundry plugin. | PASS — Playwright landing regression; screenshot 01 |
| P8A-004 | P3 | Three `size-4.5` classes violated the repository’s Tailwind utility rule and could produce missing icon sizing. | Static search. | Replaced with explicit `size-[18px]`. | PASS — lint/build |
| P8A-005 | P2 | Wallet signature route tests used the default 5-second timeout even though cold Next/Viem module import exceeded it on the Windows audit host, causing false negatives. | Reproduced in two full-suite runs; focused test completed in about 6 seconds. | Kept every assertion and applied a 15-second timeout only to the three affected tests. | PASS — focused 3/3 and final full suite |

## Non-defect limitations

- No `.git` directory is present, so Git history and diff provenance are BLOCKED.
- Supabase is unconfigured, so real session cookies, RLS, cloud CRUD, settings, and public indexing cannot be validated end to end.
- No reviewed registry address is configured, so browser publication and genuine QIE passport verification remain disabled.
- No injected wallet extension is available in the Playwright environment.
- The host is Node 25.3.0; Node 22 LTS remains the supported release target.
