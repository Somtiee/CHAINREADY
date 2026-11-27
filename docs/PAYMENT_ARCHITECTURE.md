# ChainReady Payment Architecture

**Status:** Phase 8C implementation; production transfers disabled  
**Verified:** November 27, 2026

## Product and business model

ChainReady's public deployment-readiness workflow remains free:

- public source and QIE contract scans;
- readiness reports, JSON export, and public report verification;
- manual DriftGuard comparison;
- developer CLI and example GitHub Actions workflow;
- basic local project management; and
- Release Passport publication without a ChainReady service fee (the publisher still pays QIE network gas).

The only payment represented in the current interface is an **optional voluntary support payment**. It does not unlock features, improve a score, accelerate verification, or certify a contract.

Future commercial plans are product proposals, not active subscriptions:

| Plan | Proposed price | Proposed scope | Current state |
|---|---:|---|---|
| Pro | $9/month | scheduled monitoring, private projects, advanced integrations, custom alerts | Planned; no checkout or entitlement |
| Team | $29/month | team workspace, shared controls, premium API access | Planned; no checkout or entitlement |

## Verified QUSDC facts

The QIE developer portal and QUSDC page list QUSDC on QIE Mainnet at:

`0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5`

On November 27, 2026, direct read-only calls to `https://rpc1mainnet.qie.digital` returned:

- chain ID `0x7c6` / **1990**;
- `name()` = **QUSDC**;
- `symbol()` = **QUSDC**; and
- `decimals()` = **6**.

The official QIE QUSDC page says this asset is not Circle-issued native USDC. ChainReady must identify it as QUSDC, never as Circle USDC. No QUSDC address is configured for QIE Testnet because no official Testnet address was verified.

## Configuration model

Payment configuration is separate from the registry deployer and application developer:

| Configuration | Exposure | Purpose |
|---|---|---|
| `QIE_DEPLOYER_KEY` | server/local process only | Registry deployment; never treasury custody |
| `NEXT_PUBLIC_CHAINREADY_LOCAL_TOKEN_ADDRESS` | browser-visible | Valueless local mock token only |
| `NEXT_PUBLIC_CHAINREADY_LOCAL_TREASURY_ADDRESS` | browser-visible | Local Hardhat recipient only |
| Production treasury | intentionally unset | Must be supplied after operator review; setting an address alone will not enable transfers |

The current code accepts transfer requests only when `NEXT_PUBLIC_CHAINREADY_PAYMENT_MODE=local`, the connected chain is Hardhat `31337`, and both local addresses validate. The production configuration remains code-disabled even if an environment value is added accidentally.

The reusable payment record contains:

- environment and chain ID;
- token contract, identity, and decimals;
- treasury recipient;
- atomic amount and display amount;
- payment purpose;
- interface/verification status; and
- genuine transaction reference after wallet submission.

## Responsibilities

### Application developer

- Maintains the UI, verifier, and configuration gates.
- Never receives or stores treasury keys.
- Cannot substitute a developer or deployment address for the treasury.
- Keeps free features independent from payment state.

### Treasury operator

- Controls the reviewed external wallet or multisignature.
- Approves the production address and publishes it through a documented verification ceremony.
- Manages signer rotation, reconciliation, accounting, refunds, and incident response.
- Does not share signing material with the application or deployment automation.

### Payment sender

- Reviews network, token, amount, recipient, and gas in their own wallet.
- Retains custody and may reject the request without losing product access.
- Understands that a voluntary contribution is not a security audit or purchase of a shipped premium feature.

### Payment verification service

- Reads the receipt from a trusted RPC for the expected chain.
- Verifies success, sender, direct token call, exact recipient, exact atomic amount, authentic token `Transfer` log, confirmations, and uniqueness.
- Treats browser-submitted status and a bare transaction hash as untrusted input.
- Uses an authoritative unique constraint on `(chain_id, transaction_hash)` before any production credit is issued.

## Receipt verification

`src/lib/payments/verify.ts` is a pure, reusable verifier. Its fail-closed order is:

1. Reject an already-credited transaction hash.
2. Match the exact chain.
3. Require a successful receipt.
4. Match the receipt sender.
5. Require a direct call to the configured token.
6. Decode the ERC-20 `Transfer` event from the configured token address.
7. Match sender, treasury recipient, and atomic amount.
8. Require the configured number of confirmations.

The browser-local history on `/support` is explicitly a local simulation record, not an invoice or authoritative production credit. A production verification service must fetch its own receipt and persist a database-backed idempotency record.

## Local simulation

`MockQUSDC.sol` has six decimals and emits standard `Transfer` events. It is deliberately minimal and has no deployment script for QIE.

1. Start a local Hardhat node in one terminal: `npx hardhat node`.
2. Deploy the mock in another: `npm run payments:deploy:local`.
3. Put the printed mock token and second signer address into an uncommitted `.env.local`.
4. Set `NEXT_PUBLIC_CHAINREADY_PAYMENT_MODE=local`.
5. Add local chain `31337` to the test wallet and use only the prefunded Hardhat accounts.

Never reuse a real wallet secret with the public Hardhat development mnemonic.

## Future subscriptions (design only)

A future subscription service should keep settlement, entitlement, and treasury accounting separate:

- **One-time support:** no entitlement; verified once and recorded idempotently.
- **Subscription:** creates a bounded entitlement with plan, owner, start, expiry, renewal state, and source payment reference.
- **Expiration:** server-authoritative timestamp; grace periods explicit and never inferred from a connected wallet.
- **Renewal:** new verified settlement extends entitlement; duplicate receipts do not.
- **Refunds:** reconciliation creates an attributable adjustment; it does not rewrite chain history.
- **Accounting:** treasury ledger imports are reconciled to verified receipt records and purpose codes.
- **Notifications:** RPC/indexer observations enter an idempotent queue; a webhook is evidence to re-check, not proof by itself.

No recurring contract, token allowance, automatic pull payment, checkout, webhook, or premium entitlement is implemented in Phase 8C.

## Production activation gate

Real transfers remain blocked until all of the following are complete:

- authorized operator supplies and verifies the treasury address;
- multisignature policy and signer recovery are reviewed;
- legal, tax, refund, sanctions, and accounting requirements are reviewed by qualified operators;
- server-side receipt verification and durable unique crediting are deployed;
- production RPC redundancy, confirmation policy, reorg handling, rate limits, and monitoring are tested;
- the exact transaction UI and terms are approved; and
- a separate explicit release changes the production-disabled code gate.
