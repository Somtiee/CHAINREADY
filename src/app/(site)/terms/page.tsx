import type { Metadata } from "next";
import Link from "next/link";
import { Scale, ShieldAlert, Wallet } from "lucide-react";
import { ScopeNotice } from "@/components/common/notices";
import { LegalSection, LegalShell } from "@/components/legal/legal-shell";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "Terms for the ChainReady developer preview, including source analysis, read-only on-chain reconnaissance, and the absence of warranties or billing.",
};

const SECTIONS = [
  { id: "acceptance", label: "Acceptance" },
  { id: "preview", label: "Developer preview" },
  { id: "no-audit", label: "Not an audit" },
  { id: "use", label: "Acceptable use" },
  { id: "content", label: "Your content" },
  { id: "reports", label: "Reports and verification" },
  { id: "wallets", label: "Wallets and networks" },
  { id: "third-parties", label: "Third-party services" },
  { id: "warranty", label: "No warranty" },
  { id: "liability", label: "Liability" },
  { id: "changes", label: "Changes" },
];

export default function TermsPage() {
  return (
    <LegalShell
      eyebrow="Terms"
      title="A developer preview, with the fine print kept honest."
      description="These terms cover the Phase 5 ChainReady build: public readiness tools, optional wallet persistence, and configuration-gated Release Passport commitments. There is no service-level commitment or substitute for a professional audit."
      updated="November 27, 2026"
      sections={SECTIONS}
    >
      <ScopeNotice
        title="Read this before relying on a report"
        tone="warning"
        icon={<ShieldAlert aria-hidden="true" />}
      >
        ChainReady performs static source checks. It does not prove that a contract is safe, and a
        passing score is not an audit. You remain responsible for testing, review, and any
        deployment you choose to make.
      </ScopeNotice>

      <LegalSection id="acceptance" title="Acceptance">
        <p>
          By using this application, you agree to these terms. If you do not agree, do not use the
          product. These terms apply to the web application, its local analyzer, workspace,
          comparison and verification features, network health checks, and read-only on-chain scanner.
        </p>
        <p>
          You must be at least 13 years old and legally able to enter into this agreement. If you
          use ChainReady on behalf of an organization, you represent that you have authority to
          accept these terms for that organization.
        </p>
      </LegalSection>

      <LegalSection id="preview" title="Developer preview">
        <p>
          ChainReady is an early-stage hackathon project, not a company with a production service
          commitment. Features may change, break, or be removed without notice. The application is
          provided free of charge, with no subscription, checkout, or plan enforcement.
        </p>
        <p>
          Roadmap items such as team collaboration, billing, organization roles, policy gates,
          and paid infrastructure are clearly labeled as planned. They are not available in
          this build, and nothing on the marketing pages is a promise that they will ship on a
          particular date.
        </p>
      </LegalSection>

      <LegalSection id="no-audit" title="Not an audit">
        <p>
          ChainReady is a readiness aid. Source scans read Solidity patterns; on-chain scans read
          deployed bytecode and public QIE RPC/explorer metadata. ChainReady does not compile,
          execute, fuzz, or formally verify a contract, fully recover unverified source, model
          economic incentives, or prove that detected owner and proxy signals are complete.
        </p>
        <ul>
          <li>Findings may be false positives, and the analyzer may miss real vulnerabilities.</li>
          <li>A high score means only that the implemented checks did not trigger.</li>
          <li>
            The product is not a substitute for a professional security audit, a bug bounty, or
            independent review.
          </li>
          <li>You are responsible for testing on QIE Testnet before any production deployment.</li>
        </ul>
        <p>
          Do not describe a ChainReady report as an audit, certification, or guarantee of safety.
        </p>
      </LegalSection>

      <LegalSection id="use" title="Acceptable use">
        <p>You agree not to:</p>
        <ul>
          <li>Use ChainReady for unlawful activity or to facilitate harm to others.</li>
          <li>
            Attempt to disrupt, overload, or probe the hosting infrastructure or public QIE RPC
            endpoints through this application.
          </li>
          <li>
            Misrepresent a generated report as an independent audit, an official certification, or
            a statement by ChainReady about a deployed contract.
          </li>
          <li>
            Remove or obscure the disclaimers, sample-data labels, or verification warnings in a
            way that misleads a reader.
          </li>
          <li>Upload content you do not have the right to analyze.</li>
        </ul>
        <p>
          ChainReady may restrict access if the application is used in a way that threatens the
          service or other users. Public tools remain account-free; configured cloud accounts may
          also be restricted or removed at the persistence layer.
        </p>
      </LegalSection>

      <LegalSection id="content" title="Your content">
        <p>
          You retain ownership of the source code and project information you load into
          ChainReady. You grant ChainReady only the limited permission needed to process that
          content locally in your browser and produce a report. No license is granted for
          ChainReady to publish, sell, or train models on your source.
        </p>
        <p>
          You are responsible for ensuring you have permission to analyze the code you upload,
          including code owned by an employer or client. Do not put secrets, personal data, or
          confidential material in project names, descriptions, or other free-text fields; those
          fields are stored in local storage.
        </p>
        <p>
          The ChainReady name, logo, interface, and analyzer implementation remain the property of
          the project maintainers. These terms do not grant a license to reuse them except as
          necessary to use the product.
        </p>
      </LegalSection>

      <LegalSection id="reports" title="Reports and verification">
        <p>
          A sealed report contains a SHA-256 fingerprint and can be verified for internal
          consistency. Verification is unkeyed and unsigned: it shows that the report has not
          changed since sealing, not who created it or whether the underlying contract is safe.
        </p>
        <p>
          Reports stored in your browser can be modified by anyone with access to that browser.
          A configured Release Passport can prove that a publisher committed to a canonical
          report hash on QIE. It does not prove report accuracy, authorship of source, or safety.
        </p>
        <p>
          The sample report shown in the interface is generated from a deliberately flawed example
          contract. It is labeled sample data and must not be presented as the result of a live
          deployment scan.
        </p>
      </LegalSection>

      <LegalSection id="wallets" title="Wallets and networks">
        <p className="flex items-start gap-2">
          <Wallet className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Wallet connection is optional. ChainReady does not take custody or ask for private
            keys or seed phrases. It may request the documented authentication signature and, only
            after explicit approval, a Release Passport registry publish/update/revoke transaction.
            You are responsible for reviewing transaction arguments, gas, wallet permissions, and
            the network before approval.
          </span>
        </p>
        <p>
          QIE Mainnet and Testnet are operated by third parties. ChainReady does not control their
          availability, consensus, RPC responses, or explorer data. Network status is provided for
          convenience and may be delayed, incomplete, or wrong.
        </p>
      </LegalSection>

      <LegalSection id="third-parties" title="Third-party services">
        <p>
          The application links to QIE explorers, the QIE faucet, wallet providers, and hosting
          infrastructure. Those services are governed by their own terms and privacy policies.
          ChainReady is not responsible for their content, availability, or data practices.
        </p>
        <p>
          Supabase persistence, wallet authentication, and Release Passport publication activate
          only when configured. ChainReady does not integrate a payment processor, recurring
          billing, or token approvals. The support page can request only a valueless mock-token
          transfer on local Hardhat chain 31337 when deliberately configured. Production QUSDC
          transfers remain disabled and require updated operator and legal review before use.
        </p>
      </LegalSection>

      <LegalSection id="warranty" title="No warranty">
        <p className="flex items-start gap-2">
          <Scale className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            The product is provided “as is” and “as available,” without warranties of any kind,
            express or implied, including merchantability, fitness for a particular purpose,
            non-infringement, accuracy, and uninterrupted or error-free operation.
          </span>
        </p>
        <p>
          ChainReady does not warrant that the analyzer will detect any particular vulnerability,
          that a report is complete or correct, or that the application will be available at any
          given time. Some jurisdictions do not allow certain warranty exclusions, so parts of this
          section may not apply to you.
        </p>
      </LegalSection>

      <LegalSection id="liability" title="Liability">
        <p>
          To the maximum extent permitted by law, the maintainers of ChainReady are not liable for
          indirect, incidental, special, consequential, or punitive damages, or for lost profits,
          lost data, failed deployments, exploited contracts, or loss of digital assets arising
          from your use of the product.
        </p>
        <p>
          Where liability cannot be excluded, it is limited to the amount you paid to use
          ChainReady, which is zero for the Phase 1 preview. Nothing in these terms limits rights
          that cannot be limited by applicable law.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes">
        <p>
          These terms may be updated as the product evolves. The date at the top of the page
          reflects the current version. Continued use after a change means you accept the updated
          terms. Material changes affecting accounts, billing, or on-chain features will be
          presented before those features are enabled.
        </p>
        <p>
          No specific jurisdiction is designated for these preview terms, and no
          jurisdiction-specific legal review has been performed. This page is a project notice,
          not a negotiated contract.
        </p>
        <p>
          See the <Link href="/security">security overview</Link> and{" "}
          <Link href="/privacy">privacy notice</Link> for the related technical and data-handling
          details.
        </p>
      </LegalSection>
    </LegalShell>
  );
}
