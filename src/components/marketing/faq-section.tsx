import Link from "next/link";
import { ArrowUpRight, MessageCircleQuestion } from "lucide-react";
import { SectionHeading } from "@/components/marketing/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FAQ_ITEMS } from "@/data/faq";

export function FaqSection({ className }: { className?: string }) {
  return (
    <section id="faq" className={className ?? "section-pad border-t border-border"}>
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <SectionHeading
            eyebrow="Questions"
            title="Straight answers about the Phase 1 boundary."
            description="ChainReady is explicit about what it checks, what it stores, and what it does not do yet."
          />
          <div className="mt-7 rounded-xl border border-border bg-surface/50 p-4">
            <div className="flex items-center gap-2">
              <MessageCircleQuestion
                className="size-4 text-brand-strong dark:text-brand"
                aria-hidden="true"
              />
              <p className="text-sm font-medium">Still deciding?</p>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Read the docs for the full rule set, integrity model, and roadmap.
            </p>
            <Link
              href="/docs"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
            >
              Open documentation
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <Accordion type="single" collapsible className="border-t border-border">
          {FAQ_ITEMS.map((item, index) => (
            <AccordionItem key={item.question} value={`faq-${index}`}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
