import type { Metadata } from "next";
import Link from "next/link";
import { Fingerprint, LockKeyhole, ShieldCheck } from "lucide-react";
import { ScopeNotice } from "@/components/common/notices";
import { LegalSection, LegalShell } from "@/components/legal/legal-shell";

export const metadata: Metadata = {
  title: "Security",
  description:
    "How ChainReady handles source code, sealed reports, read-only QIE reconnaissance, wallet connections, and local storage.",
};

const SECTIONS = [
  { id: "model", label: "Security model" },
  { id: "source", label: "Source handling" },
  { id: "integrity", label: "Report integrity" },
  { id: "wallet", label: "Wallets and networks" },
  { id: "storage", label: "Local storage" },
  { id: "limitations", label: "Known limitations" },
  { id: "disclosure", label: "Reporting a problem" },
];

export default function SecurityPage() {
  return (
    <LegalShell
      eyebrow="Security"
      title="Local-first by design, explicit about the limits."
      description="Source analysis stays in your browser. Public scanning remains account-free; Phase 4 optionally adds server-verified wallet sessions and owner-scoped Supabase persistence."
      updated="November 27, 2026"
      sections={SECTIONS}
    >
      <ScopeNotice
        title="Phase 4 security posture"
        tone="info"
        icon={<ShieldCheck aria-hidden="true" />}
      >
        ChainReady is an early-stage developer tool. It is not a security audit, a custodian, or
        an on-chain verification service. Read the limitations below before relying on a report
        for a production deployment.
      </ScopeNotice>

      <LegalSection id="model" title="Security model">
        <p>
          ChainReady is deliberately local-first. There are no accounts, no cloud workspace, and no
          server-side store for source code or reports. The static analyzer, report sealing, and
          report verification all run in your browser. Server routes fetch public QIE network
          health and perform read-only reconnaissance for a public contract address and network
          selected by the user.
        </p>
        <p>
          This architecture reduces the amount of data that can be exposed by a ChainReady
          backend, because that backend does not hold your work. It does not make the tool
          invulnerable. The security of your workspace depends on the security of your browser,
          your device, and the origin serving this application.
        </p>
        <ul>
          <li>
            <strong>Optional account system:</strong> public tools require no login. Configured
            cloud workspaces use a wallet signature, expiring one-time nonce, and HttpOnly session.
          </li>
          <li>
            <strong>No source upload:</strong> the full source file is never sent to ChainReady
            servers.
          </li>
          <li>
            <strong>No custody:</strong> ChainReady never receives private keys. Wallet signatures
            authenticate sessions; registry writes require separate, explicit wallet approval.
          </li>
          <li>
            <strong>Configuration-gated writes:</strong> Release Passport publication is disabled
            unless a reviewed registry address is configured for the selected QIE network.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="source" title="Source handling">
        <p>
          When you load a Solidity file, its contents are read with the browser File API and
          analyzed in memory. ChainReady does not upload, log, or persist the complete source
          file. The scanner does not need a wallet, an email address, or an account.
        </p>
        <p>
          A sealed report does contain limited source-derived material: a SHA-256 source
          fingerprint, line and character counts, and short evidence snippets attached to
          findings. Those snippets can include a line or two of your contract. They are stored
          with the report in this browser&apos;s local storage, so treat a saved report as
          sensitive as the excerpt it contains.
        </p>
        <p>
          Source is held in component memory while the scan page is open. Reloading or closing
          the page discards it. If you use a shared device, clear the workspace and close the
          browser when you are finished.
        </p>
      </LegalSection>

      <LegalSection id="integrity" title="Report integrity">
        <p>
          Sealing computes a SHA-256 hash of the canonical report payload and a SHA-256 hash of
          the normalized source. Verification recomputes both values and checks that the
          schema, timestamp, score, grade, summary, and category totals are internally
          consistent.
        </p>
        <p>
          <strong>This is tamper-evident, not tamper-proof.</strong> The hash is unkeyed and
          unsigned. Anyone can edit a report, recompute its hash, and produce a payload that
          passes the current verification checks. Verification proves that a report has not
          changed since it was sealed; it does not prove who created it, when it was created, or
          that ChainReady endorsed it. The verification screen states this explicitly.
        </p>
        <ul>
          <li>
            <strong>Source fingerprint:</strong> a hash of normalized source, included so two
            reports can be compared without sharing the file. The source itself is not embedded.
          </li>
          <li>
            <strong>Report fingerprint:</strong> a hash over the report content, excluding the
            hash field itself.
          </li>
          <li>
            <strong>Configuration-gated passport:</strong> a configured, active Release Passport
            can prove that a wallet published a matching commitment. Without one, a report hash
            remains a local integrity aid, not a public proof.
          </li>
        </ul>
        <p>
          Read the{" "}
          <Link href="/docs#integrity">integrity documentation</Link> for the exact canonical
          hashing and verification rules.
        </p>
      </LegalSection>

      <LegalSection id="wallet" title="Wallets and networks">
        <p>
          Wallet connection is optional. ChainReady asks for an account and chain, reads public
          balances, and can request one human-readable authentication signature for an expiring
          nonce. The server verifies it before issuing an opaque HttpOnly, SameSite session
          cookie. A connected address alone is never authentication. ChainReady does not request
          arbitrary signatures or private keys. Phase 5 can request only an explicitly reviewed
          registry publish, update, or revoke transaction when a verified registry is configured.
          The Phase 8C support interface can additionally request one exact mock-token transfer
          only on local Hardhat chain 31337. Production transfers and every token approval remain
          disabled.
        </p>
        <p>
          When you connect a wallet, your wallet provider and the relevant RPC endpoint receive
          the public address and request metadata under their own policies. Disconnecting tells
          ChainReady to forget the connection; it may not revoke permissions stored inside your
          wallet extension. Manage those permissions in the wallet itself.
        </p>
        <p>
          The <Link href="/network">network status</Link> page calls a server route that makes
          parallel JSON-RPC requests to public QIE endpoints. Those requests contain no wallet
          address, source code, or report content. Standard request metadata such as IP address
          and user agent may be processed by the hosting provider as part of serving the
          application.
        </p>
        <p>
          The on-chain scanner sends the selected network and public contract address to
          <code className="mx-1 rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
            /api/contract/scan
          </code>
          . That route performs bounded, read-only RPC and explorer requests. It validates chain
          IDs, limits input and response sizes, uses timeouts and a per-scan request budget, and
          applies a shared Supabase-backed limit when configured, with a bounded per-instance fallback. It never receives full source code or
          requests a signature or transaction.
        </p>
        <p>
          Release Passport publication stores only a publisher address, hashed project/release
          identifiers, RFC 8785/SHA-256 report commitment, scanned chain and block, schema version,
          timestamp, and revocation state. Raw reports, source, repository contents, findings, and
          application metadata are never transaction arguments. The wallet returns the real
          transaction hash and QIE provides confirmation; unavailable evidence is never simulated.
        </p>
        <p>
          Public passport hosting is a separate, explicit opt-in. The server accepts a directory record only after validating the authenticated wallet, canonical report hash, successful registry transaction, matching event, and current commitment. The hosted report is downloadable and can contain short evidence snippets; full source is never accepted.
        </p>
        <p>
          Payment receipt verification does not trust a browser status or transaction hash. It
          requires the configured chain, successful receipt, expected sender and direct token
          call, exact treasury recipient and amount, a genuine ERC-20 Transfer event, sufficient
          confirmations, and an unused hash. The current history is local simulation evidence,
          not an authoritative production credit.
        </p>
      </LegalSection>

      <LegalSection id="storage" title="Local storage">
        <p>
          Projects and reports are stored under the browser key{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
            chainready.workspace.v1
          </code>
          . The workspace holds project names, optional descriptions and contract addresses,
          network selection, timestamps, and reports. It never holds private keys or complete
          source files. The verification handoff uses a separate session storage entry that is
          cleared when the tab closes.
        </p>
        <p>
          Local storage is readable by any script running on this origin. A cross-site scripting
          flaw, a malicious browser extension, or physical access to an unlocked device could
          expose it. ChainReady cannot remotely wipe a workspace. Delete individual projects in{" "}
          <Link href="/app/projects">Projects</Link>, or clear site data in your browser to
          remove everything.
        </p>
        <p>
          There is no encryption at rest beyond whatever your browser and operating system
          provide. Do not store secrets in project names or descriptions.
        </p>
      </LegalSection>

      <LegalSection id="limitations" title="Known limitations">
        <ul>
          <li>
            <strong>Separate evidence scopes:</strong> the source analyzer reads patterns and does
            not compile, execute, fuzz, or formally verify a contract. The on-chain scanner reads
            deployed bytecode and public metadata, but it does not recover complete source logic
            or prove that the contract is safe.
          </li>
          <li>
            <strong>Heuristic rules:</strong> the 26 Phase 1 checks can produce false positives
            and false negatives. A passing report is not evidence that a contract is safe.
          </li>
          <li>
            <strong>No dependency review:</strong> imported libraries, compiler bugs, economic
            design, oracle behavior, and operational key management are outside scope.
          </li>
          <li>
            <strong>Limited authenticity:</strong> a sealed file alone is unkeyed and unsigned.
            A Release Passport proves a publisher committed to its hash, not report accuracy.
          </li>
          <li>
            <strong>No availability guarantee:</strong> this is a hackathon build with no
            SLA, audit, or incident-response program.
          </li>
        </ul>
        <p>
          Use reports as a review checklist. Before deploying value-bearing contracts, obtain an
          independent professional audit and test on QIE Testnet first.
        </p>
      </LegalSection>

      <LegalSection id="disclosure" title="Reporting a problem">
        <p>
          ChainReady does not operate a bug bounty, a formal vulnerability disclosure program, or a
          security contact queue. Do not send private keys, seed phrases, or live exploit
          details through public channels.
        </p>
        <p>
          If you find a security issue, document the affected route or component, the steps to
          reproduce it, and the impact, then raise it privately with the project maintainers
          through the channel where this build was submitted. There is no guaranteed response
          time.
        </p>
        <p className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-3 text-xs">
          <LockKeyhole className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>
            ChainReady will never ask for your seed phrase or private key. Any request that does
            is not from this project.
          </span>
        </p>
        <p className="flex items-start gap-2 text-xs">
          <Fingerprint className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>
            For the product-level trust model, see{" "}
            <Link href="/docs#integrity">Integrity and verification</Link> and the{" "}
            <Link href="/privacy">privacy notice</Link>.
          </span>
        </p>
      </LegalSection>
    </LegalShell>
  );
}
