"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Cloud,
  Compass,
  Fingerprint,
  FolderKanban,
  GitCompareArrows,
  LayoutDashboard,
  Menu,
  Radio,
  ScanLine,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { WalletAuthButton } from "@/components/auth/wallet-auth-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WalletButton } from "@/components/web3/wallet-button";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { cn } from "@/lib/utils";

const WORKSPACE_NAV = [
  { label: "Overview", href: "/app", icon: LayoutDashboard, exact: true },
  { label: "Projects", href: "/app/projects", icon: FolderKanban },
  { label: "Cloud dashboard", href: "/app/cloud", icon: Cloud },
  { label: "Settings", href: "/app/settings", icon: Settings },
  { label: "New scan", href: "/scan", icon: ScanLine },
] as const;

const TOOL_NAV = [
  { label: "Compare", href: "/compare", icon: GitCompareArrows },
  { label: "Verify", href: "/verify", icon: Fingerprint },
  { label: "Network", href: "/network", icon: Radio },
  { label: "Explore", href: "/explore", icon: Compass },
  { label: "Docs", href: "/docs", icon: BookOpen },
] as const;

const PAGE_TITLES: Record<string, string> = {
  "/app": "Overview",
  "/app/projects": "Projects",
  "/app/cloud": "Cloud dashboard",
  "/app/settings": "Settings",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const title = PAGE_TITLES[pathname] ?? "Workspace";

  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/8 bg-[oklch(0.11_0.01_138)] text-white lg:flex lg:flex-col">
        <SidebarContent pathname={pathname} onNavigate={() => setOpenPath(null)} />
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            aria-label="Close navigation"
            onClick={() => setOpenPath(null)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[17.5rem] flex-col border-r border-white/8 bg-[oklch(0.11_0.01_138)] text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/8 px-4">
              <Logo wordmarkClassName="text-white" />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setOpenPath(null)}
                aria-label="Close navigation"
              >
                <X className="size-4" />
              </Button>
            </div>
            <SidebarContent pathname={pathname} onNavigate={() => setOpenPath(null)} />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border glass">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setOpenPath(pathname)}
              aria-label="Open navigation"
            >
              <Menu className="size-5" />
            </Button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span>Workspace</span>
                <ChevronRight className="size-3" aria-hidden="true" />
                <span className="truncate text-foreground/80">{title}</span>
              </div>
              <p className="truncate text-sm font-semibold tracking-[-0.01em]">{title}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <WalletAuthButton />
              <WalletButton className="hidden sm:inline-flex" />
              <ThemeToggle />
              <Button asChild size="sm">
                <Link href="/scan">
                  <ScanLine className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">New scan</span>
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <main className="grid-bg mx-auto min-h-[calc(100dvh-4rem)] w-full max-w-[1600px] px-4 py-6 [background-size:64px_64px] sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function SidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const { projects, hydrated } = useWorkspace();

  return (
    <>
      <div className="hidden h-16 items-center border-b border-white/8 px-4 lg:flex">
        <Logo wordmarkClassName="text-white" />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-2 pb-2 font-mono text-[10px] font-medium tracking-[0.14em] text-white/35 uppercase">
          Workspace
        </p>
        <nav className="space-y-0.5" aria-label="Workspace">
          {WORKSPACE_NAV.map((item) => {
            const active =
              "exact" in item && item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                  active
                    ? "bg-white/10 text-white shadow-sm ring-1 ring-white/10"
                    : "text-white/55 hover:bg-white/6 hover:text-white",
                )}
              >
                <item.icon
                  className={cn("size-4", active && "text-brand")}
                  aria-hidden="true"
                />
                <span className="flex-1">{item.label}</span>
                {item.href === "/app/projects" && hydrated && projects.length > 0 ? (
                  <span className="font-mono text-[10px] text-white/35">
                    {projects.length}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <p className="mt-6 px-2 pb-2 font-mono text-[10px] font-medium tracking-[0.14em] text-white/35 uppercase">
          Tools
        </p>
        <nav className="space-y-0.5" aria-label="Tools">
          {TOOL_NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                  active
                    ? "bg-white/10 text-white shadow-sm ring-1 ring-white/10"
                    : "text-white/55 hover:bg-white/6 hover:text-white",
                )}
              >
                <item.icon
                  className={cn("size-4", active && "text-brand")}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-3.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-3.5 text-brand" aria-hidden="true" />
            <p className="text-xs font-medium">Local-first + optional cloud</p>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-white/45">
            Local projects remain available. Authenticated persistence activates only when
            Supabase is configured.
          </p>
          <Link
            href="/docs#roadmap"
            onClick={onNavigate}
            className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium underline-offset-4 hover:underline"
          >
            View roadmap
            <ChevronRight className="size-3" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="border-t border-white/8 p-3">
        <div className="mb-2 flex items-center justify-between px-1">
          <Badge variant="outline">Phase 5</Badge>
          <span className="font-mono text-[9px] text-white/35">v0.1.0</span>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-white/45 transition-colors hover:bg-white/6 hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to chainready.app
        </Link>
      </div>
    </>
  );
}
