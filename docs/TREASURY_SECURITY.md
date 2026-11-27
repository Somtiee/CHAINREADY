# ChainReady Treasury Security

**Status:** Design and operator checklist; no production treasury configured

## Required separation

The treasury is not the application developer wallet, registry deployer, CI identity, hosting account, or Supabase service identity. Compromise of any one development system must not authorize treasury movement.

ChainReady does not generate seed phrases, export keys, hold private keys, or automatically create a live wallet. The production address remains unset until an authorized operator supplies and verifies it.

## Recommended control model

The QIE developer portal lists Safe as live on QIE Mainnet. Subject to independent operator verification of the official Safe deployment and transaction behavior, a dedicated Safe multisignature is the preferred architecture.

Recommended baseline:

- at least three independent signers with a two-signature threshold;
- hardware-backed keys held by separate people or operational roles;
- no signer seed stored in source control, CI, password-manager notes, cloud drives, or application environment variables;
- a separate low-balance test process before accepting production support;
- address allowlisting and spending limits where the reviewed Safe deployment supports them; and
- documented signer replacement and loss recovery.

A single externally owned account may be simpler but creates a single point of compromise and is not preferred for production funds.

## Address verification ceremony

Before any production UI change:

1. Treasury operators create the dedicated wallet outside ChainReady.
2. Each signer independently verifies chain ID 1990 and the Safe/application origin.
3. Operators record the address, threshold, signer list, and creation transaction through a private operational record.
4. Two authorized people compare the full address against the QIE explorer—not a truncated UI value.
5. The application developer adds only the public address in a reviewed change.
6. A second operator verifies the rendered token, chain, and recipient from a clean device.
7. A minimal-value transaction and server-side receipt verification are exercised before public activation.
8. The approved address and effective date are published in ChainReady documentation.

DNS, chat messages, screenshots, and clipboard contents are not sufficient verification on their own.

## Transaction controls

- Accept only the official reviewed QUSDC contract for chain 1990.
- Never assume the Mainnet address exists on Testnet.
- Do not request ERC-20 unlimited allowances for voluntary support.
- Prefer direct exact-amount `transfer` calls so evidence is unambiguous.
- Display the complete recipient before wallet approval and make it copyable.
- Require a successful receipt, exact `Transfer` event, and confirmation policy.
- Enforce durable duplicate prevention before crediting or issuing a receipt.
- Treat reorgs, RPC disagreement, and unavailable evidence as pending/unknown, never paid.

## Key and access lifecycle

- Inventory signer devices and review access at least quarterly.
- Remove a departing or compromised signer promptly under the approved threshold process.
- Test recovery with a valueless/local or approved low-risk environment.
- Keep registry deployment keys separate and short-lived.
- Never place a treasury private key in `NEXT_PUBLIC_*`, Vercel environment variables, GitHub Actions, Supabase, browser storage, or support tickets.

## Accounting and reconciliation

The treasury operator owns the authoritative ledger. Each record should retain chain ID, transaction hash, token, sender, recipient, atomic amount, purpose, block, confirmations, and reconciliation status. Database records must be append-only or auditable, with a unique constraint on chain and transaction hash.

Voluntary support must be accounted for separately from future subscription revenue. Refunds are new transactions linked to the original record, not edits to the original receipt.

## Incident response

If a recipient, signer, or application origin may be compromised:

1. Keep production payment UI disabled or disable it immediately.
2. Do not instruct users to send to a replacement address through an informal channel.
3. Use the multisignature recovery/rotation procedure.
4. Reconcile affected transactions directly from QIE RPC and explorer evidence.
5. Publish a clear incident notice through verified project channels.
6. Rotate affected non-treasury credentials and review application changes.
7. Require the full address-verification ceremony before reactivation.

## Operator sign-off required

Production activation needs written approval for the treasury address, signer policy, confirmation count, reconciliation owner, refund policy, legal/tax posture, incident contacts, and final payment wording. Phase 8C supplies none of those approvals and transfers no live funds.
