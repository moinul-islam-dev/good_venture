import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    Location01Icon,
    Mail01Icon,
    Call02Icon,
    ArrowUpRight01Icon,
    SparklesIcon,
    FavouriteIcon,
} from "@hugeicons/core-free-icons";

const quickLinks = [
    { label: "Home", href: "/" },
    { label: "Upcoming Events", href: "/upcoming-events" },
    { label: "Create Event", href: "/create-event" },
    { label: "Manage Events", href: "/manage-events" },
    { label: "Joined Events", href: "/joined-events" },
] as const;

const causeCategories = [
    { label: "Winter Relief", badge: "bg-note-purple" },
    { label: "Food Distribution", badge: "bg-note-amber" },
    { label: "Cleanup Drive", badge: "bg-note-lime" },
    { label: "Tree Plantation", badge: "bg-note-lime" },
    { label: "Community Donation", badge: "bg-note-peach" },
] as const;

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="border-t border-border bg-card text-foreground">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
                    {/* Column 1: Brand & Mission */}
                    <div className="lg:col-span-4 space-y-4">
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground transition-transform duration-200 group-hover:scale-105">
                                <HugeiconsIcon icon={FavouriteIcon} size={17} />
                            </span>
                            <span className="text-xl font-bold tracking-tight text-foreground">
                                Good Venture
                            </span>
                        </Link>

                        <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                            A community-driven social event platform connecting volunteers and
                            local organizers to create measurable grassroots impact across
                            Bangladesh.
                        </p>

                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/20 text-foreground text-xs font-semibold">
                            <HugeiconsIcon icon={SparklesIcon} size={14} />
                            <span>Together for Every Community</span>
                        </div>
                    </div>

                    {/* Column 2: Quick Navigation */}
                    <div className="lg:col-span-3 space-y-4">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                            Explore
                        </h3>
                        <ul className="space-y-2.5">
                            {quickLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        <span>{link.label}</span>
                                        <HugeiconsIcon
                                            icon={ArrowUpRight01Icon}
                                            size={14}
                                            className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Column 3: Social Causes */}
                    <div className="lg:col-span-2 space-y-4">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                            Initiatives
                        </h3>
                        <ul className="space-y-2.5">
                            {causeCategories.map((item) => (
                                <li key={item.label}>
                                    <Link
                                        href="/upcoming-events"
                                        className="inline-flex items-center gap-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        <span
                                            className={`h-2.5 w-2.5 rounded-full shrink-0 ${item.badge}`}
                                        />
                                        <span>{item.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Column 4: Contact & HQ */}
                    <div className="lg:col-span-3 space-y-4">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                            Contact Us
                        </h3>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li className="flex items-start gap-2.5">
                                <HugeiconsIcon
                                    icon={Location01Icon}
                                    size={17}
                                    className="shrink-0 mt-0.5 text-primary"
                                />
                                <span>Dhanmondi, Dhaka 1209, Bangladesh</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <HugeiconsIcon
                                    icon={Mail01Icon}
                                    size={17}
                                    className="shrink-0 text-primary"
                                />
                                <a
                                    href="mailto:hello@goodventure.org"
                                    className="hover:text-foreground transition-colors"
                                >
                                    hello@goodventure.org
                                </a>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <HugeiconsIcon
                                    icon={Call02Icon}
                                    size={17}
                                    className="shrink-0 text-primary"
                                />
                                <a
                                    href="tel:+8801700000000"
                                    className="hover:text-foreground transition-colors"
                                >
                                    +880 1700-000000
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Copyright Bar */}
                <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-muted-foreground">
                    <p>
                        &copy; {currentYear}{" "}
                        <span className="font-semibold text-foreground">Good Venture</span>.
                        All rights reserved.
                    </p>

                    <p className="inline-flex items-center gap-1.5">
                        <span>Built with</span>
                        <HugeiconsIcon
                            icon={FavouriteIcon}
                            size={15}
                            className="text-destructive"
                        />
                        <span>for community volunteers</span>
                    </p>
                </div>
            </div>
        </footer>
    );
}