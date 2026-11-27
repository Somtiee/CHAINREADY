import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PRICING_PLANS } from "@/data/pricing";
import { cn } from "@/lib/utils";

export function PricingCards({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-4 lg:grid-cols-3", className)}>
      {PRICING_PLANS.map((plan) => (
        <div
          key={plan.id}
          className={cn(
            "relative flex flex-col rounded-2xl border border-border bg-card p-6",
            plan.highlighted && "brand-glow border-brand/40",
          )}
        >
          {plan.badge ? (
            <Badge
              variant={plan.highlighted ? "brand" : "outline"}
              className="absolute top-5 right-5"
            >
              {plan.badge}
            </Badge>
          ) : null}

          <div>
            <h3 className="text-sm font-semibold tracking-[-0.01em]">{plan.name}</h3>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold tracking-[-0.05em]">{plan.price}</span>
              <span className="text-xs text-muted-foreground">{plan.period}</span>
            </div>
            <p className="mt-3 min-h-10 text-sm leading-relaxed text-muted-foreground">
              {plan.description}
            </p>
          </div>

          <div className="mt-6">
            {plan.cta.href ? (
              <Button asChild className="w-full">
                <Link href={plan.cta.href}>
                  {plan.cta.label}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            ) : (
              <Button type="button" variant="outline" className="w-full" disabled>
                <Minus className="size-4" aria-hidden="true" />
                {plan.cta.label}
              </Button>
            )}
            {plan.cta.note ? (
              <p className="mt-2.5 text-center text-[11px] leading-relaxed text-muted-foreground">
                {plan.cta.note}
              </p>
            ) : null}
          </div>

          <div className="my-6 h-px bg-border" />

          <ul className="space-y-2.5">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5 text-sm">
                <Check
                  className={cn(
                    "mt-0.5 size-3.5 shrink-0",
                    plan.highlighted
                      ? "text-brand-strong dark:text-brand"
                      : "text-muted-foreground",
                  )}
                  aria-hidden="true"
                />
                <span className="leading-relaxed text-foreground/80">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
