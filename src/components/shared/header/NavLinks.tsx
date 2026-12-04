"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "./nav-items";

interface NavLinksProps {
  items: NavItem[];
  isAuthenticated: boolean;
}

export function NavLinks({ items, isAuthenticated }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1.5 rounded-full border border-border/80 bg-secondary/70 p-1.5 lg:flex">
      {items.map((item) => {
        if (item.requiresAuth && !isAuthenticated) return null;

        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative flex items-center gap-2 rounded-full px-4 py-1.5 text-[14px] font-medium transition-all duration-200",
              isActive
                ? "bg-card font-semibold text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isActive && (
              <span className="size-1.5 rounded-full bg-brand ring-2 ring-brand/30" />
            )}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}