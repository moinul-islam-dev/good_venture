import Link from "next/link";
import { headers } from "next/headers";
import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon } from "@hugeicons/core-free-icons";

import { auth } from "@/lib/auth";
import { navItems } from "./nav-items";
import { DesktopUserMenu } from "./DesktopUserMenu";
import { NavLinks } from "./NavLinks";
import { MobileNavMenu } from "./MobileNavMenu";
import { ThemeToggle } from "@/components/theme-provider/ThemeToggle";
import UserNavActions from "./UserNavActions";

const Navbar = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const user = session?.user;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Good Venture Brand Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card px-3 py-1.5 shadow-2xs transition-all duration-200 hover:border-brand"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground transition-transform duration-200 group-hover:scale-105">
            <HugeiconsIcon icon={FavouriteIcon} size={17} />
          </span>

          <span className="text-lg font-bold tracking-tight text-foreground">
            Good Venture
          </span>
        </Link>

        {/* Desktop Center Navigation with Active Pill Indicator */}
        <NavLinks items={navItems} isAuthenticated={Boolean(session)} />

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          {/* Desktop Right Actions / User Menu */}
          <div className="hidden lg:block">
            <DesktopUserMenu
              user={
                user
                  ? {
                      name: user.name,
                      email: user.email,
                      image: user.image ?? null,
                    }
                  : null
              }
            />
          </div>

          {/* Mobile Navigation */}
          <MobileNavMenu
            navItems={navItems}
            user={
              user
                ? {
                    name: user.name,
                    email: user.email,
                    image: user.image ?? null,
                  }
                : null
            }
          />

          {/* <UserNavActions /> */}
        </div>
      </div>
    </header>
  );
};

export default Navbar;