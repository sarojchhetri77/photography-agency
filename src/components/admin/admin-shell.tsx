"use client";

import {
  Briefcase,
  ExternalLink,
  FlaskConical,
  Heart,
  Images,
  Inbox,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Quote,
  Settings,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { type AdminIconKey, adminNav } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useEnquiries } from "./admin-data-provider";

const ICONS: Record<AdminIconKey, LucideIcon> = {
  layout: LayoutGrid,
  images: Images,
  heart: Heart,
  briefcase: Briefcase,
  package: Package,
  inbox: Inbox,
  quote: Quote,
  settings: Settings,
};

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { enquiries } = useEnquiries();
  const newCount = enquiries.filter((e) => e.status === "new").length;

  return (
    <ul className="space-y-0.5">
      {adminNav.map((item) => {
        const Icon = ICONS[item.icon];
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-10 items-center gap-3 rounded-md px-3 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              )}
            >
              <Icon className={cn("size-4", active && "text-sidebar-primary")} aria-hidden="true" />
              <span className="flex-1">{item.label}</span>
              {item.icon === "inbox" && newCount > 0 ? (
                <span className="rounded-full bg-sidebar-primary px-1.5 py-0.5 text-[0.6875rem] font-medium text-sidebar-primary-foreground tabular-nums">
                  {newCount}
                  <span className="sr-only"> new</span>
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-6 pb-8">
        <Link href="/admin" onClick={onNavigate} className="block font-display text-xl text-sidebar-foreground">
          Saki <span className="italic">Creatives</span>
        </Link>
        <p className="mt-1 text-xs text-sidebar-foreground/60">Studio admin</p>
      </div>
      <nav aria-label="Admin" className="flex-1 px-3">
        <NavLinks onNavigate={onNavigate} />
      </nav>
      <div className="space-y-1 border-t border-sidebar-border px-3 py-4 text-sm">
        <Link href="/" className="flex min-h-9 items-center gap-2 rounded-md px-3 text-sidebar-foreground/70 hover:text-sidebar-foreground">
          <ExternalLink className="size-3.5" aria-hidden="true" /> Agency site
        </Link>
        <Link
          href="/weddings"
          className="flex min-h-9 items-center gap-2 rounded-md px-3 text-sidebar-foreground/70 hover:text-sidebar-foreground"
        >
          <ExternalLink className="size-3.5" aria-hidden="true" /> Wedding site
        </Link>
        <form action="/admin/logout" method="post">
          <button
            type="submit"
            className="flex min-h-9 w-full items-center gap-2 rounded-md px-3 text-left text-sidebar-foreground/70 hover:text-sidebar-foreground"
          >
            <LogOut className="size-3.5" aria-hidden="true" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="sticky top-0 hidden h-svh bg-sidebar lg:block">
        <SidebarBody />
      </aside>

      <div className="min-w-0">
        <div
          role="note"
          className="flex items-start gap-2 border-b border-[#e3d3ad] bg-[#f6ecd6] px-4 py-2.5 text-[0.8125rem] text-[#5c4a26] sm:items-center sm:px-6"
        >
          <FlaskConical className="mt-0.5 size-4 shrink-0 sm:mt-0" aria-hidden="true" />
          <p>
            <strong className="font-semibold">Demo mode.</strong> No database yet: changes are kept in this browser tab only and reset when
            you refresh.
          </p>
        </div>

        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="inline-flex size-10 items-center justify-center rounded-md hover:bg-muted"
              aria-label="Open navigation"
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
              <SheetTitle className="sr-only">Admin navigation</SheetTitle>
              <SheetDescription className="sr-only">Sections of the studio admin</SheetDescription>
              <SidebarBody onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <span className="font-display text-lg">
            Saki <span className="italic">Creatives</span>
          </span>
        </header>

        <main id="main" className="mx-auto w-full max-w-7xl px-4 pt-8 pb-28 sm:px-6 lg:px-10 lg:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}
