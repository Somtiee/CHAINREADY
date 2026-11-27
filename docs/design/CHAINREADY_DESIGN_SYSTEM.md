# ChainReady Design System

**Version:** Phase 8B  
**Concept:** The Web3 Deployment Control Room  
**Principle:** Evidence before execution.

## Product character

ChainReady should feel like calm infrastructure: precise, legible, operational, and honest about evidence quality. It is not a trading terminal, casino interface, generic AI landing page, or decorative “crypto” site.

The system takes inspiration from the modular product storytelling of Scalable, the density and restraint of Linear and Vercel, Stripe’s editorial hierarchy, and shadcn/ui’s accessible composition. No reference assets, layouts, graphics, or code are copied.

## Color

| Role | Light | Dark | Use |
|---|---|---|---|
| Background | warm off-white | rich graphite | Page canvas |
| Card | near-white warm surface | raised graphite | Forms, reports, data modules |
| Primary | acid lime | acid lime | Primary actions and verified/control cues |
| Foreground | green-black graphite | warm near-white | Primary text |
| Muted | warm gray-green | cool gray-green | Supporting text and inactive controls |
| Success | green | bright green | Confirmed evidence only |
| Warning | amber | amber | Review conditions and partial evidence |
| Destructive | red | bright red | Failed validation and irreversible actions |
| Info | blue | blue | Neutral informational states |

Tokens live in `src/app/globals.css` and remain semantic: components use `background`, `card`, `border`, `brand`, `success`, `warning`, and related roles instead of arbitrary page-specific colors.

## Typography

- **Editorial display:** Geist Sans, weight 600, tight tracking, line height near 1.0.
- **Interface text:** Geist Sans, 12–16px depending on hierarchy.
- **Technical labels:** Geist Mono, 10px, uppercase, 0.16–0.19em tracking.
- **Code/evidence:** Geist Mono with horizontal overflow where needed.
- Headings use `text-balance`; descriptive copy uses `text-pretty`.
- Dense report data remains at least 10px and is never the only carrier of status.

## Layout and spacing

- Content container: 1320px maximum with 16px mobile, 32px tablet, and 40px desktop gutters.
- Marketing sections: 64px mobile, 96px tablet, 112px large desktop.
- Application shell: 256px fixed desktop rail and responsive drawer below 1024px.
- Cards use 12–16px radii. Large product frames use 16px.
- Borders and alignment do more work than shadows.
- Wide pricing data switches to stacked plan cards below 768px.

## Core visual patterns

### Control panel

`control-panel` provides a quiet raised surface, one-pixel border, inset highlight, and restrained depth. It is the default visual language for cards across marketing and application routes.

### Technical label

`technical-label` identifies systems, modes, evidence types, and small operational metadata. It must not replace a clear human-readable heading.

### Status pulse

`status-pulse` is reserved for genuinely available systems or live status references. It must not imply that an unavailable registry, cloud service, or scan passed.

### Terminal surface

`terminal-surface` is used for CLI/code demonstrations. It is always labeled as sample or documentation content when not backed by a live command.

### Editorial rule

`editorial-rule` separates narrative from evidence with a short lime registration mark. It creates identity without gradients or decorative illustrations.

## Component behavior

- **Buttons:** minimum 44px on coarse pointers; primary actions use acid lime; destructive actions remain red.
- **Inputs:** 44px default height, strong focus ring, persistent labels, bounded help/error text.
- **Tabs:** compact on desktop and touch-safe on coarse pointers.
- **Cards:** shared control-panel styling; headers separate context from data.
- **Badges:** status is always written as text; color is supplementary.
- **Tables:** horizontal scrolling is retained where semantic tabular comparison matters; pricing has stacked mobile cards.
- **Empty states:** explain why data is absent and offer one useful next action.
- **Loading states:** skeletons/spinners keep the destination layout stable.
- **Errors:** use direct language, preserve prior valid data where possible, and never show false success.

## Motion

- Motion is limited to 200ms state transitions, small hover lifts, scanner progress, and status feedback.
- No continuous decorative parallax or background movement.
- `prefers-reduced-motion: reduce` disables animation, smooth scrolling, and transition duration.

## Accessibility baseline

- Semantic landmarks and heading order are preserved.
- Skip link remains the first keyboard stop.
- Visible two-pixel focus rings remain global.
- Icon-only buttons require accessible names.
- Status uses text plus icon/color.
- Body copy and controls use semantic color tokens designed for both themes.
- Touch controls target 44px on coarse pointers.
- Mobile navigation locks/contains navigation state and supports Escape.
- This baseline is tested but is not claimed to be a complete WCAG certification.

## Content rules

- Sample data must say “Sample data” or “Illustrative”.
- PASS is used only for confirmed evidence.
- UNKNOWN and unavailable evidence never become success.
- Release Passport language distinguishes integrity from security.
- No fake users, customers, transactions, metrics, audit claims, or deployment claims.
- Primary CTA: **Run a Free Scan**.
- Secondary landing CTA: **Explore ChainReady**.
