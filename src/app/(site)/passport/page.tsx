import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { PassportVerifier } from "@/components/passport/passport-verifier";
import { Web3Provider } from "@/components/web3-provider";
export const metadata: Metadata = { title: "Release Passport", description: "Independently recompute a ChainReady report commitment and compare it with the publisher-scoped QIE registry record." };
export default function PassportPage() { return <><PageHeader eyebrow="On-chain evidence" title="Verify a Release Passport." description="Recompute the canonical report hash locally and compare it with the exact commitment published by a developer wallet on QIE. A passport is evidence of publication, not a security certificate."/><Web3Provider><PassportVerifier/></Web3Provider></>; }

