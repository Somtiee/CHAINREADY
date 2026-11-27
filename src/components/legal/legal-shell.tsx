import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/common/page-header";

export function LegalShell({
  eyebrow,
  title,
  description,
  updated,
  sections,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  updated: string;
  sections: { id: string; label: string }[];
  children: ReactNode;
}) {
  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={<Badge variant="outline">Developer preview</Badge>}
      />
      <div className="container-page py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-16">
          <aside className="hidden lg:block">
            <nav className="sticky top-24" aria-label="On this page">
              <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                On this page
              </p>
              <ul className="mt-3 space-y-1">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                    >
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground">
                Last updated
                <br />
                <span className="font-medium text-foreground">{updated}</span>
              </p>
            </nav>
          </aside>

          <div className="min-w-0 max-w-3xl">
            <p className="mb-8 text-xs text-muted-foreground lg:hidden">
              Last updated {updated}
            </p>
            <div className="space-y-9">{children}</div>
          </div>
        </div>
      </div>
    </>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-xl font-semibold tracking-[-0.03em]">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
