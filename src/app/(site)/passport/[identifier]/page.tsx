import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicPassport } from "@/components/passport/public-passport";
export const metadata: Metadata = { title: "Public Release Passport", description: "View and independently verify a published ChainReady report commitment on QIE." };
export default function PublicPassportPage({ params }: { params: Promise<{ identifier: string }> }) { return <Suspense fallback={<div className="container-page py-16 text-center text-sm text-muted-foreground">Loading public passport…</div>}><PublicPassportContent params={params}/></Suspense>; }
async function PublicPassportContent({ params }: { params: Promise<{ identifier: string }> }) { const { identifier } = await params; return <PublicPassport identifier={identifier}/>; }
