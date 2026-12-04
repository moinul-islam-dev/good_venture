"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AddCircleIcon,
  ArrowDown01Icon,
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

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
          router.refresh();
        },
      },
    });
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
          <Link href="/register">Register</Link>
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
    <div className="relative">
      <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
        <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-full border border-border bg-card p-1 pr-3 transition-colors hover:border-brand focus:outline-none">
          <Avatar className="size-8 border border-border">
            <AvatarImage src={user.image ?? undefined} alt={user.name} />
            <AvatarFallback className="bg-brand text-xs font-bold text-brand-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="max-w-30 truncate text-[13px] font-semibold text-foreground">
            {user.name}
          </span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            size={15}
            className="text-muted-foreground"
          />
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
                href="/dashboard/manage-events"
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
                href="/dashboard/create-event"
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
                href="/dashboard/joined-events"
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
    </div>
  );
}