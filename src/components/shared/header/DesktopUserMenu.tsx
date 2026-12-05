"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AddCircleIcon,
  Calendar03Icon,
  Logout03Icon,
  Ticket01Icon,
} from "@hugeicons/core-free-icons";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DesktopUserMenuProps {
  user: {
    name: string;
    email: string;
    image: string | null;
  } | null;
}

export function DesktopUserMenu({ user }: DesktopUserMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setOpen(false);
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/");
            router.refresh();
          },
        },
      });
    } finally {
      setLoggingOut(false);
    }
  };

  // Unauthenticated State
  if (!user) {
    return (
      <div className="flex items-center gap-2.5">
        <Button
          variant="ghost"
          className="h-10 rounded-full px-4 text-[14px] font-semibold text-foreground hover:bg-card"
        >
          <Link href="/login">Login</Link>
        </Button>

        <Button
          className="h-10 rounded-full bg-primary px-5 text-[14px] font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90"
        >
          <Link href="/signup">Register</Link>
        </Button>
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex items-center gap-2.5">
      {/* 1. Avatar-only Dropdown Menu with Hover Name Tooltip */}
      <div className="group/avatar relative">
        <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
          <DropdownMenuTrigger
            aria-label={user.name}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-border bg-card p-0.5 transition-all duration-200 hover:scale-105 hover:border-brand focus:outline-none data-[state=open]:border-brand"
          >

            <Avatar className="size-full">
              <AvatarImage
                src={user.image ?? undefined}
                alt={user.name}
                className="object-cover" // 👈 
              />
              <AvatarFallback className="bg-brand text-xs font-bold text-brand-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>

          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-60 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl"
          >
            <DropdownMenuGroup className="space-y-0.5 py-1">
              <DropdownMenuLabel className="px-2.5 py-2">
                <p className="truncate text-sm font-bold text-foreground">
                  {user.name}
                </p>
                <p className="truncate text-xs font-normal text-muted-foreground">
                  {user.email}
                </p>
              </DropdownMenuLabel>

              <DropdownMenuSeparator className="bg-border" />

              <DropdownMenuItem

                className="cursor-pointer rounded-xl px-2.5 py-2 text-[14px] font-medium text-foreground focus:bg-accent"
              >
                <Link
                  href="/manage-events"
                  className="flex w-full items-center gap-2.5"
                >
                  <HugeiconsIcon
                    icon={Calendar03Icon}
                    size={16}
                    className="text-foreground dark:text-brand"
                  />
                  Manage Events
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem

                className="cursor-pointer rounded-xl px-2.5 py-2 text-[14px] font-medium text-foreground focus:bg-accent"
              >
                <Link
                  href="/create-event"
                  className="flex w-full items-center gap-2.5"
                >
                  <HugeiconsIcon
                    icon={AddCircleIcon}
                    size={16}
                    className="text-foreground dark:text-brand"
                  />
                  Create Event
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem

                className="cursor-pointer rounded-xl px-2.5 py-2 text-[14px] font-medium text-foreground focus:bg-accent"
              >
                <Link
                  href="/joined-events"
                  className="flex w-full items-center gap-2.5"
                >
                  <HugeiconsIcon
                    icon={Ticket01Icon}
                    size={16}
                    className="text-muted-foreground"
                  />
                  Joined Events
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="bg-border" />

            <DropdownMenuItem
              onClick={handleLogout}
              className="mt-1 cursor-pointer rounded-xl px-2.5 py-2 text-[14px] font-medium text-destructive focus:bg-destructive/15 focus:text-destructive"
            >
              <HugeiconsIcon icon={Logout03Icon} size={16} className="mr-2.5" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Hover Tooltip: Shows Display Name when dropdown is closed */}
        {!open && (
          <div
            role="tooltip"
            className="pointer-events-none absolute top-full left-1/2 z-50 mt-2.5 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-xl border border-border bg-popover px-3 py-1.5 text-xs font-semibold text-popover-foreground opacity-0 shadow-md transition-all duration-200 group-hover/avatar:translate-y-0 group-hover/avatar:opacity-100"
          >
            {user.name}
            <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rotate-45 border-t border-l border-border bg-popover" />
          </div>
        )}
      </div>

      {/* 2. Separate Circular Red Logout Button (Expands on Hover) */}
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        aria-label="Logout"
        className="group/logout inline-flex h-10 w-10 cursor-pointer items-center justify-start overflow-hidden rounded-full border border-destructive/30 bg-destructive/10 px-2.5 text-destructive transition-all duration-300 ease-out hover:w-28 hover:border-destructive hover:bg-destructive hover:text-white focus-visible:w-28 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive disabled:opacity-50"
      >
        <HugeiconsIcon
          icon={Logout03Icon}
          size={18}
          className="shrink-0 transition-transform duration-300 group-hover/logout:scale-105"
        />
        <span className="ml-2 max-w-0 overflow-hidden whitespace-nowrap text-xs font-bold opacity-0 transition-all duration-300 group-hover/logout:max-w-[70px] group-hover/logout:opacity-100 group-focus-visible/logout:max-w-[70px] group-focus-visible/logout:opacity-100">
          {loggingOut ? "..." : "Logout"}
        </span>
      </button>
    </div>
  );
}