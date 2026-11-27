"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  Menu,
  ScanLine,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SITE_NAV, TOOL_NAV } from "@/lib/site";
import { cn } from "@/lib/utils";

const DESKTOP_LINKS = [
  { label: "Product", href: "/#product" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Developers", href: "/#developers" },
  { label: "Pricing", href: "/pricing" },
  { label: "Support", href: "/support" },
  { label: "Docs", href: "/docs" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 glass">
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-0.5 rounded-xl border border-border bg-background/55 p-1 lg:flex" aria-label="Main navigation">
            {DESKTOP_LINKS.slice(0, 1).map((link) => (
              <HeaderLink key={link.href} href={link.href} active={pathname === link.href}>
                {link.label}
              </HeaderLink>
            ))}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
                >
                  Tools
                  <ChevronDown className="size-3.5" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel>Readiness tools</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {TOOL_NAV.map((link) => (
                  <DropdownMenuItem key={link.href} asChild>
                    <Link href={link.href}>
                      {link.label}
                      <ArrowUpRight className="ml-auto size-3.5 opacity-40" />
                    </Link>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/app">
                    <LayoutDashboard className="size-3.5" />
                    Open workspace
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {DESKTOP_LINKS.slice(1).map((link) => (
              <HeaderLink key={link.href} href={link.href} active={pathname === link.href}>
                {link.label}
              </HeaderLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            href="/network"
            className="hidden items-center gap-2 rounded-full border border-border bg-background/55 px-3 py-1.5 font-mono text-[9px] tracking-[0.08em] text-muted-foreground xl:flex"
          >
            <span className="status-pulse size-1.5 rounded-full bg-brand-strong dark:bg-brand" />
            QIE STATUS
          </Link>
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/app">Open app</Link>
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/scan">
              <ScanLine className="size-3.5" aria-hidden="true" />
              Run a Free Scan
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpenPath(open ? null : pathname)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-border bg-background shadow-2xl lg:hidden"
        >
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile navigation">
            {SITE_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpenPath(null)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/85 hover:bg-muted"
              >
                {link.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-border" />
            <p className="px-3 pb-1 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              Tools
            </p>
            {TOOL_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpenPath(null)}
                className="rounded-lg px-3 py-2.5 text-sm text-foreground/80 hover:bg-muted"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 px-1">
              <Button asChild variant="outline" size="sm">
                <Link href="/app" onClick={() => setOpenPath(null)}>
                  Open app
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/scan" onClick={() => setOpenPath(null)}>
                Run a Free Scan
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function HeaderLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-8 items-center rounded-lg px-3 text-[13px] transition-colors",
        active
          ? "bg-muted text-foreground"
          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
