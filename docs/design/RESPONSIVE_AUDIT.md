# Phase 8B Responsive Audit

**Date:** November 27, 2026  
**Browser:** Production-mode Chrome through Playwright  
**Routes:** landing, scanner, workspace, DriftGuard, network, passport verifier, documentation, and pricing

## Viewport matrix

| Width | Result | Notes |
|---:|---|---|
| 320px | PASS | Single-column control modules; no horizontal page overflow |
| 360px | PASS | CTAs wrap; report preview remains readable |
| 375px | PASS | Mobile navigation and scanner controls fit |
| 390px | PASS | Full mobile screenshot captured |
| 430px | PASS | Cards use available width without clipping |
| 768px | PASS | Tablet grids and pricing transition correctly |
| 1024px | PASS | Desktop navigation/application breakpoints engage cleanly |
| 1440px | PASS | Primary desktop composition and dark theme captured |
| 1920px | PASS | Content remains bounded at 1320px; typography does not over-expand |

## Verified behaviors

- No document-level horizontal overflow on the eight audited routes at any required width.
- Mobile navigation opens, remains keyboard accessible, and provides touch-sized controls.
- Scanner tabs, source form, QIE network form, and report actions remain usable on narrow screens.
- Pricing comparison switches to stacked capability cards below 768px.
- Existing tables keep a contained horizontal scroller when table semantics matter.
- Application sidebar becomes an accessible mobile drawer below 1024px.
- Report/code values break or scroll within their component rather than widening the page.
- Light and dark themes render without console or hydration errors.
- Skip navigation remains the first keyboard focus target.
- Reduced-motion rules are present and apply globally.

## Evidence files

- `landing-light-320.png`
- `landing-light-390.png`
- `landing-light-768.png`
- `landing-light-1440.png`
- `landing-light-1920.png`
- `mobile-navigation-390.png`
- `landing-dark-1440.png`
- `workspace-dark-1440.png`

## Limitations

- Automated overflow and keyboard checks do not replace testing with VoiceOver, NVDA, TalkBack, zoom/reflow, or a formal contrast audit.
- Real injected-wallet dialogs, cloud-populated tables, and confirmed registry transaction views remain configuration-blocked.
