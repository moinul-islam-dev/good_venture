"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AddCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  CheckmarkBadge01Icon,
  Location01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    id: "discover-events",
    badge: "Browse & Filter",
    title: "Discover Local Welfare Drives",
    description:
      "Find verified winter clothing distributions, blanket drives, and community relief events happening across districts near you.",
    icon: Location01Icon,
    cardAccent: "bg-note-lime text-foreground",
    href: "/notes",
    ctaLabel: "Explore Events",
  },
  {
    id: "instant-join",
    badge: "One-Click Participation",
    title: "Join Events as a Volunteer",
    description:
      "Sign up for upcoming social drives in seconds, view event schedules and drop-off points, and coordinate directly with organizers.",
    icon: UserGroupIcon,
    cardAccent: "bg-note-purple text-foreground",
    href: "/joined-events",
    ctaLabel: "View Joined Events",
  },
  {
    id: "host-campaigns",
    badge: "Organizer Tools",
    title: "Create & Manage Your Drives",
    description:
      "Launch your own winter relief or charity initiative, set target goals, update event details, and monitor participant signups effortlessly.",
    icon: AddCircleIcon,
    cardAccent: "bg-note-peach text-foreground",
    href: "/create-event",
    ctaLabel: "Create an Event",
  },
  {
    id: "verified-impact",
    badge: "Community Trust",
    title: "Transparent & Impact-Driven",
    description:
      "Every event includes clear location details, date timelines, and live attendee counts so donors and volunteers know where help goes.",
    icon: CheckmarkBadge01Icon,
    cardAccent: "bg-note-amber text-foreground",
    href: "/how-it-works",
    ctaLabel: "See How It Works",
  },
] as const;

export function FeaturesSection() {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);

  React.useEffect(() => {
    if (!api) return;

    setCurrent(api.selectedScrollSnap());

    const onSelect = () => {
      setCurrent(api.selectedScrollSnap());
    };

    api.on("select", onSelect);
    api.on("reInit", onSelect);

    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  return (
    <section
      aria-labelledby="features-heading"
      className="relative w-full overflow-hidden border-b border-border/70 bg-background py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-2xs">
              <span className="size-2 rounded-full bg-brand" />
              <span>Why Good Venture</span>
            </div>

            <h2
              id="features-heading"
              className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-[42px] lg:leading-[1.12]"
            >
              Built to turn local kindness into{" "}
              <span className="underline decoration-brand decoration-4 underline-offset-4">
                organized action.
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Whether you want to distribute winter essentials in your area or
            volunteer for an ongoing drive, everything you need lives in one
            simple workspace.
          </p>
        </div>

        {/* ShadCN Carousel: Focused Middle Card + Scaled/Blurry Side Cards on Mobile/Tablet */}
        <div className="relative mt-12 lg:mt-16">
          <Carousel
            setApi={setApi}
            opts={{
              align: "center",
              loop: true,
              breakpoints: {
                "(min-width: 1024px)": {
                  align: "start",
                  loop: false,
                  watchDrag: false,
                },
              },
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-3 py-3 sm:-ml-5 lg:py-0">
              {FEATURES.map((feature, idx) => {
                const isActive = current === idx;

                return (
                  <CarouselItem
                    key={feature.id}
                    onClick={() => !isActive && api?.scrollTo(idx)}
                    className="basis-[78%] pl-3 sm:basis-[54%] sm:pl-5 md:basis-[44%] lg:basis-1/4"
                  >
                    <div
                      className={cn(
                        "group relative flex h-full flex-col justify-between rounded-3xl border bg-card p-6 transition-all duration-300 ease-out lg:hover:-translate-y-1 lg:hover:border-brand/70 lg:hover:shadow-lg",
                        isActive
                          ? "z-10 scale-100 border-brand/80 opacity-100 blur-none shadow-lg lg:border-border lg:shadow-2xs"
                          : "cursor-pointer scale-[0.91] border-border/60 opacity-60 blur-[1.5px] select-none lg:cursor-default lg:scale-100 lg:border-border lg:opacity-100 lg:blur-none lg:select-auto"
                      )}
                    >
                      <div>
                        {/* Top Row: Pastel Icon Container + Step Number */}
                        <div className="flex items-center justify-between">
                          <div
                            className={cn(
                              "grid size-12 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-105",
                              feature.cardAccent
                            )}
                          >
                            <HugeiconsIcon icon={feature.icon} size={22} />
                          </div>

                          <span className="font-mono text-xs font-semibold text-muted-foreground/70">
                            0{idx + 1}
                          </span>
                        </div>

                        {/* Badge */}
                        <p className="mt-6 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                          {feature.badge}
                        </p>

                        {/* Card Title */}
                        <h3 className="mt-1.5 text-lg font-bold tracking-tight text-foreground">
                          {feature.title}
                        </h3>

                        {/* Card Description */}
                        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                          {feature.description}
                        </p>
                      </div>

                      {/* Bottom Subtle Action Link */}
                      <div className="mt-6 border-t border-border/70 pt-4">
                        <Link
                          href={feature.href}
                          tabIndex={isActive ? 0 : -1}
                          className={cn(
                            "inline-flex items-center gap-1.5 text-xs font-bold text-foreground transition-colors group-hover:text-primary dark:group-hover:text-brand",
                            !isActive && "pointer-events-none lg:pointer-events-auto"
                          )}
                        >
                          <span>{feature.ctaLabel}</span>
                          <HugeiconsIcon
                            icon={ArrowUpRight01Icon}
                            size={15}
                            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </Link>
                      </div>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>

            {/* Left Slide Button (Mobile & Tablet) */}
            <button
              type="button"
              onClick={() => api?.scrollPrev()}
              aria-label="Previous feature"
              className="absolute top-1/2 left-1 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-md backdrop-blur-sm transition-all hover:scale-105 hover:border-brand hover:bg-brand hover:text-brand-foreground sm:left-2 lg:hidden"
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
            </button>

            {/* Right Slide Button (Mobile & Tablet) */}
            <button
              type="button"
              onClick={() => api?.scrollNext()}
              aria-label="Next feature"
              className="absolute top-1/2 right-1 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-md backdrop-blur-sm transition-all hover:scale-105 hover:border-brand hover:bg-brand hover:text-brand-foreground sm:right-2 lg:hidden"
            >
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
            </button>
          </Carousel>

          {/* Center Dot Indicators (Mobile & Tablet) */}
          <div
            role="tablist"
            aria-label="Feature slides"
            className="mt-5 flex items-center justify-center gap-2 lg:hidden"
          >
            {FEATURES.map((feature, idx) => (
              <button
                key={feature.id}
                type="button"
                role="tab"
                aria-selected={current === idx}
                aria-label={`Go to feature ${idx + 1}: ${feature.title}`}
                onClick={() => api?.scrollTo(idx)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  current === idx
                    ? "w-7 bg-brand"
                    : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                )}
              />
            ))}
          </div>
        </div>

        {/* Bottom Highlight Banner */}
        <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:p-8 lg:mt-12">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-foreground sm:text-xl">
              Ready to make this winter warmer for someone?
            </h3>
            <p className="text-sm text-muted-foreground">
              Browse active clothing drives near you or host your own community
              event in under two minutes.
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            {/* <Button
              className="h-11 flex-1 rounded-full bg-brand px-6 text-sm font-bold text-brand-foreground hover:bg-brand/90 sm:flex-initial"
            >
              <Link href={`/upcoming-events/${event._id}`}>Browse All Events</Link>
            </Button> */}

            <Button
              variant="outline"
              className="h-11 flex-1 rounded-full border-border bg-background px-6 text-sm font-semibold text-foreground hover:bg-muted sm:flex-initial"
            >
              <Link href="/create-event">Host a Drive</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FeaturesSection;