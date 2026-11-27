import Link from "next/link";
import { ArrowRight, CircleDollarSign } from "lucide-react";
import { PricingCards } from "@/components/pricing/pricing-cards";
import { SectionHeading } from "@/components/marketing/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function PricingSection() {
  return (
    <section id="pricing" className="section-pad border-t border-border bg-surface/25">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Pricing"
            title="Free to start. Honest about what comes next."
            description="Core readiness tools remain free. Proposed Pro and Team plans are previews and cannot be purchased yet."
          />
          <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Badge variant="brand">
              <CircleDollarSign className="size-3" />
              No recurring billing
            </Badge>
            <Button asChild variant="outline">
              <Link href="/pricing">
                Compare plans
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>

        <PricingCards className="mt-12" />

        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          Pro ($9/month proposed) and Team ($29/month proposed) are roadmap previews. No
          checkout, subscription, or premium entitlement is implemented. Voluntary QUSDC support
          remains production-disabled pending treasury review.
        </p>
      </div>
    </section>
  );
}
