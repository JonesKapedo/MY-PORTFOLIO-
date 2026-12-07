import { Link, useRouterState } from "@tanstack/react-router";
import {
  CircleHelp,
  Handshake,
  Home,
  LayoutGrid,
  PenLine,
  Sparkles,
} from "lucide-react";
import type { ComponentType } from "react";
import { tactileClick } from "@/lib/tactile";
import { NAV } from "@/lib/site";
import { cn } from "@/lib/utils";

const NAV_ICONS: Record<
  (typeof NAV)[number]["to"],
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  "/": Home,
  "/work": Sparkles,
  "/services": LayoutGrid,
  "/concerns": CircleHelp,
  "/partners": Handshake,
  "/brief": PenLine,
};

/** Desktop navigation rail with visible labels for wayfinding. */
export function SiteSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const isActive = (to: string) =>
    to === "/"
      ? pathname === "/"
      : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <aside
      className="pointer-events-none fixed top-1/2 left-0 z-40 hidden -translate-y-1/2 md:block"
      aria-label="Primary"
    >
      <div className="pointer-events-auto ml-2 flex flex-col rounded-2xl border border-line/50 bg-canvas/90 p-2 shadow-[var(--shadow-elevated)] backdrop-blur-md lg:ml-3 lg:p-2.5">
        <p className="mb-2 hidden px-2 pt-1 text-[9px] font-semibold tracking-[0.16em] text-subtle uppercase lg:block">
          Navigate
        </p>
        <nav className="flex flex-col gap-1" aria-label="Primary">
          {NAV.map((item) => {
            const active = isActive(item.to);
            const Icon = NAV_ICONS[item.to];
            const isCta = item.to === "/brief";
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => tactileClick()}
                aria-current={active ? "page" : undefined}
                title={item.label}
                className={cn(
                  "group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-all duration-200",
                  isCta
                    ? active
                      ? "bg-accent text-accent-fg"
                      : "bg-accent/15 text-accent hover:bg-accent/25"
                    : active
                      ? "bg-accent/15 text-accent"
                      : "text-muted hover:bg-fg/[0.05] hover:text-fg",
                )}
              >
                {Icon ? (
                  <Icon
                    className="size-4.5 shrink-0"
                    strokeWidth={1.65}
                  />
                ) : null}
                <span className="hidden min-w-0 truncate font-medium lg:inline">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
