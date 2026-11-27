import type { Metadata } from "next";
import Link from "next/link";
import { Cookie, Database, Globe2, HardDrive } from "lucide-react";
import { ScopeNotice } from "@/components/common/notices";
import { LegalSection, LegalShell } from "@/components/legal/legal-shell";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "ChainReady privacy notice: source stays in your browser, on-chain scans use public addresses, and workspace data lives in local storage.",
};

const SECTIONS = [
  { id: "summary", label: "Summary" },
  { id: "local-data", label: "Data on your device" },
  { id: "network-data", label: "Network requests" },
  { id: "cookies", label: "Cookies and analytics" },
  { id: "third-parties", label: "Third parties" },
  { id: "retention", label: "Retention and deletion" },
  { id: "rights", label: "Your choices" },
  { id: "children", label: "Children" },
  { id: "changes", label: "Changes" },
];

export default function PrivacyPage() {
  return (
    <LegalShell
      eyebrow="Privacy"
      title="Your contracts stay on your device."
      description="Public scanning remains account-free and full source stays local. Optional wallet-owned cloud storage and explicitly published passport reports require configuration and consent."
      updated="November 27, 2026"
      sections={SECTIONS}
    >
      <ScopeNotice
        title="The short version"
        tone="success"
        icon={<HardDrive aria-hidden="true" />}
      >
        ChainReady does not upload your full source file, does not require an account, and does
        not include analytics or advertising trackers. Projects and reports are stored in your
        browser. Clearing site data removes them.
      </ScopeNotice>

      <LegalSection id="summary" title="Summary">
        <p>
          ChainReady is a Phase 6 developer tool. Public scanning has no registration, billing,
          marketing email, or analytics. Source analysis, report sealing, and report
          verification run in the browser. Network health requests and on-chain contract scans
          use ChainReady API routes.
        </p>
        <p>
          The rest of this notice explains what is stored locally, what leaves your browser, and
          which third-party services are involved. It describes the current build, not a future
          cloud product.
        </p>
      </LegalSection>

      <LegalSection id="local-data" title="Data on your device">
        <p>
          When you save a scan, ChainReady writes to your browser&apos;s local storage under the
          key{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
            chainready.workspace.v1
          </code>
          . That record can include:
        </p>
        <ul>
          <li>Project name, optional description, network, and an optional public contract address.</li>
          <li>
            Reports containing the score, grade, category totals, findings, short source evidence
            snippets, line and character counts, timestamps, and SHA-256 fingerprints.
          </li>
          <li>Local identifiers used to link reports to projects and to support comparison.</li>
        </ul>
        <p>
          The full Solidity source file is not persisted. Evidence snippets attached to findings
          can contain fragments of your code, so treat saved reports accordingly. ChainReady does
          not store private keys, seed phrases, or wallet credentials.
        </p>
        <p>
          Theme preference is also stored locally so the site can remember light, dark, or system
          mode. The verification handoff uses session storage and is cleared when the tab closes.
        </p>
        <p>
          When local payment simulation is deliberately enabled, verified mock-token receipts are
          stored under <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">chainready.payments.local.v1</code>.
          These browser-local records contain public addresses, transaction hashes, amounts, and
          verification timestamps. They are not production invoices or server-side credits.
        </p>
      </LegalSection>

      <LegalSection id="network-data" title="Network requests">
        <p>
          Loading ChainReady requires standard HTTP requests to the hosting provider. Those
          requests necessarily expose metadata such as your IP address, user agent, requested
          URL, and timestamp to that provider. ChainReady does not add source code, reports, or
          wallet addresses to those requests.
        </p>
        <p>
          The <Link href="/network">network status</Link> feature calls{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
            /api/network/status
          </code>
          . That route asks public QIE RPC endpoints for the chain ID, latest block number, and
          gas price. The request contains public chain parameters only. ChainReady does not
          persist the response or associate it with a user.
        </p>
        <p>
          The on-chain scanner calls{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
            /api/contract/scan
          </code>
          . It sends the selected QIE network and the public contract address you enter. The
          server uses those values for read-only QIE RPC and explorer requests. It does not
          receive source code, sealed reports, wallet credentials, or private keys, and it does
          not persist scan results.
        </p>
        <p>
          If you connect a wallet, your wallet provider supplies your public address and balance
          data. That interaction is governed by the wallet&apos;s own privacy policy. ChainReady
          displays the connected wallet address locally. If you request dashboard authentication,
          the address, QIE chain ID, one-time nonce, message, and signature are sent to ChainReady
          for server verification. Supabase stores hashed nonce/session tokens, wallet ownership,
          optional profile metadata, projects, and saved reports when configured.
        </p>
        <p>
          Release-readiness reports call <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">/api/readiness/scan</code> with the project name, selected network, public contract address, and any optional public GitHub repository, commit, or application URL you enter. GitHub repository metadata is requested from the public GitHub REST API. Repository code is not executed. Application URLs are recorded in the returned report but are not fetched by the server. ChainReady does not persist these reports.
        </p>
        <p>
          If you explicitly opt into a public Release Passport page after a confirmed registry transaction, ChainReady uploads the exported report, project and release labels, publisher address, and publication transaction to configured Supabase storage. Reports include findings and may include short source evidence snippets. Public pages, downloads, the directory, and badges expose that data until the hosted record is removed; the QIE commitment and transaction remain permanent.
        </p>
        <p>
          Clicking an external link, such as a QIE explorer or faucet, takes you to a third-party
          site that receives your request under its own terms.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="Cookies and analytics">
        <p className="flex items-start gap-2">
          <Cookie className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Configured wallet authentication sets one opaque HttpOnly session cookie. ChainReady
            does not include third-party analytics, session replay, advertising pixels, or
            fingerprinting scripts. Theme and local workspace preferences use browser storage.
          </span>
        </p>
        <p>
          The hosting provider may use infrastructure-level cookies or logs for security, routing,
          or abuse prevention. Those are controlled by the provider, not by ChainReady.
        </p>
      </LegalSection>

      <LegalSection id="third-parties" title="Third parties">
        <ul>
          <li>
            <strong>Hosting:</strong> the application is designed for deployment on Vercel. Vercel
            processes standard request logs and serves the application under its own privacy
            terms.
          </li>
          <li>
            <strong>QIE RPC providers:</strong> public endpoints operated by the QIE ecosystem
            receive network-health and contract-scan reads. If you explicitly publish a Release
            Passport, QIE receives the public transaction and minimal commitment fields. QIE does
            not receive the raw report, source, or repository contents from that transaction.
          </li>
          <li>
            <strong>Wallet providers:</strong> browser extensions and WalletConnect relay
            infrastructure process wallet connection data when you choose to connect.
          </li>
          <li>
            <strong>Block explorers:</strong> QIE explorers receive server-side metadata lookups
            for on-chain scans and receive your browser request when you open an address or
            transaction link.
          </li>
          <li>
            <strong>GitHub:</strong> when you supply a public GitHub repository, GitHub receives bounded REST API requests for repository, README, license, commit, workflow, and root file-name metadata.
          </li>
        </ul>
        <p>
          Supabase is an optional persistence provider and is inactive when server credentials are
          absent. The build does not use a payment processor or email service. The test-only local
          mock-token flow communicates with the user-configured local Hardhat RPC and wallet.
        </p>
      </LegalSection>

      <LegalSection id="retention" title="Retention and deletion">
        <p className="flex items-start gap-2">
          <Database className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Without Supabase configuration, ChainReady retains no server-side copy of projects or
            reports. Configured cloud projects persist until deleted. Local data remains until you
            delete it, clear site data, or the browser evicts it. Published QIE commitments and
            events are public and cannot be erased; revocation marks state without deleting history.
          </span>
        </p>
        <ul>
          <li>Delete individual projects from the Projects page; their reports are removed with them.</li>
          <li>
            Clear all ChainReady data through your browser&apos;s site-data settings. The
            workspace key is{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
              chainready.workspace.v1
            </code>
            .
          </li>
          <li>Use a private window if you do not want the workspace to persist after the session.</li>
        </ul>
        <p>
          Hosting and RPC request logs are retained according to those providers&apos; policies.
          ChainReady cannot delete logs held by a third party.
        </p>
      </LegalSection>

      <LegalSection id="rights" title="Your choices">
        <p>
          Because ChainReady does not maintain an account database, there is no profile to access,
          correct, export, or delete on a server. You control the local copy directly: download a
          report to export it, delete a project to remove its history, or clear site data to erase
          everything.
        </p>
        <p className="flex items-start gap-2">
          <Globe2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            If you are in a jurisdiction with data-protection rights, note that ChainReady does
            not collect account or marketing data. Any request about hosting logs must be directed
            to the hosting provider. This notice is a product description, not legal advice.
          </span>
        </p>
      </LegalSection>

      <LegalSection id="children" title="Children">
        <p>
          ChainReady is developer tooling and is not directed to children under 13. The product
          does not knowingly collect personal information from children. Because there is no
          account system, no age verification is performed.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes">
        <p>
          This notice describes the Phase 5 build. Later phases may add teams and billing. Those
          features will require an updated
          notice before they are enabled. The date at the top of this page reflects the current
          version.
        </p>
        <p>
          For the technical controls behind these statements, read the{" "}
          <Link href="/security">security overview</Link> and the{" "}
          <Link href="/terms">terms of use</Link>.
        </p>
      </LegalSection>
    </LegalShell>
  );
}
