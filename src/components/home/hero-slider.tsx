"use client";

import * as React from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

import heroImage1 from "@/assets/Image1.jpg";
import heroImage2 from "@/assets/Image2.jpg";
import heroImage3 from "@/assets/Image3.jpg";

export interface HeroSlide {
  id: string;
  badge: string;
  headline: string;
  highlight: string;
  subtext: string;
  image: StaticImageData | string;
  alt: string;
  impactTag: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "winter-blanket-drive",
    badge: "Winter Relief Campaign",
    headline: "Share warmth with",
    highlight: "families in need.",
    subtext:
      "Join community-led winter clothing and blanket distribution drives across rural and urban areas to help vulnerable families stay warm.",
    image: heroImage1,
    alt: "Volunteers distributing warm winter blankets and clothes to local community members",
    impactTag: "500+ Blankets • Northern Districts",
  },
  {
    id: "community-volunteer-network",
    badge: "Volunteer & Join Events",
    headline: "Turn compassion into",
    highlight: "real local impact.",
    subtext:
      "Browse upcoming social welfare events near you, register as a volunteer in seconds, and stand beside people who need support most.",
    image: heroImage2,
    alt: "Group of smiling volunteers organizing relief packages together for a social event",
    impactTag: "Open Registration • Verified Drives",
  },
  {
    id: "organize-social-drives",
    badge: "Host a Social Event",
    headline: "Organize drives that",
    highlight: "bring hope together.",
    subtext:
      "Create and manage your own charity campaign, coordinate volunteer teams seamlessly, and track event participation in one place.",
    image: heroImage3,
    alt: "Community volunteers handing over winter essentials and care boxes to elders and children",
    impactTag: "Easy Event Setup • Real-Time Tracking",
  },
];

export function HeroSlider() {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);

  const autoplayPlugin = React.useRef(
    Autoplay({
      delay: 5000,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    })
  );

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
      aria-label="Featured social welfare events"
      className="relative w-full overflow-hidden bg-[#141618] text-white"
    >
      <Carousel
        setApi={setApi}
        opts={{
          align: "start",
          loop: true,
        }}
        plugins={[autoplayPlugin.current]}
        className="w-full"
      >
        <CarouselContent className="ml-0">
          {HERO_SLIDES.map((slide, index) => (
            <CarouselItem key={slide.id} className="pl-0">
              <div className="relative h-[calc(100vh-5rem)] min-h-145 max-h-215 w-full overflow-hidden">
                {/* High-Resolution Full-Bleed Visual */}
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className={cn(
                    "object-cover object-center transition-transform duration-6000 ease-out",
                    current === index ? "scale-105" : "scale-100"
                  )}
                />

                {/* Editorial Dark Vignette Overlays */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#141618]/95 via-[#141618]/72 to-[#141618]/25"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#141618] via-transparent to-[#141618]/40"
                />

                {/* Foreground Hero Content */}
                <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-14 sm:px-20 lg:px-24">
                  <div className="max-w-2xl">
                    {/* Category & Impact Pill */}
                    <div className="mb-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-[#1E2023]/80 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                      <span className="size-2 rounded-full bg-brand" />
                      <span>{slide.badge}</span>
                      <span className="text-white/30">&bull;</span>
                      <span className="text-note-purple">{slide.impactTag}</span>
                    </div>

                    {/* Punchy Headline */}
                    <h1 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl md:text-6xl lg:text-[64px]">
                      {slide.headline}{" "}
                      <span className="text-brand">{slide.highlight}</span>
                    </h1>

                    {/* Subtext */}
                    <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                      {slide.subtext}
                    </p>

                    {/* CTA Buttons */}
                    <div className="mt-8 flex flex-wrap items-center gap-3.5">
                      {/* <Button
                        className="h-12 rounded-full bg-brand px-7 text-[14px] font-bold text-brand-foreground shadow-none transition-all hover:bg-brand/90 hover:shadow-[0_0_28px_rgba(199,244,67,0.45)]"
                      >
                        <Link
                          href={`/upcoming-events/${event._id}`}
                          className="inline-flex items-center gap-2"
                        >
                          <span>Explore Events</span>
                          <HugeiconsIcon
                            icon={ArrowRight02Icon}
                            size={18}
                            className="shrink-0"
                          />
                        </Link>
                      </Button> */}

                      <Button
                        variant="outline"
                        className="h-12 rounded-full border-white/20 bg-white/10 px-6 text-[14px] font-semibold text-white backdrop-blur-md transition-all hover:border-brand/60 hover:bg-white/15 hover:text-brand"
                      >
                        <Link
                          href="/create-event"
                          className="inline-flex items-center gap-2"
                        >
                          <HugeiconsIcon
                            icon={PlusSignIcon}
                            size={17}
                            className="shrink-0"
                          />
                          <span>Create Event</span>
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Left Side Vertically Centered Arrow */}
        <button
          type="button"
          onClick={() => api?.scrollPrev()}
          aria-label="Previous slide"
          className="absolute top-1/2 left-3 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#1E2023]/75 text-white backdrop-blur-md transition-all hover:scale-105 hover:border-brand/60 hover:bg-[#1E2023] hover:text-brand sm:left-6 sm:size-12"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
        </button>

        {/* Right Side Vertically Centered Arrow */}
        <button
          type="button"
          onClick={() => api?.scrollNext()}
          aria-label="Next slide"
          className="absolute top-1/2 right-3 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#1E2023]/75 text-white backdrop-blur-md transition-all hover:scale-105 hover:border-brand/60 hover:bg-[#1E2023] hover:text-brand sm:right-6 sm:size-12"
        >
          <HugeiconsIcon icon={ArrowRight01Icon} size={20} />
        </button>

        {/* Bottom Centered Dot Indicators */}
        <div
          role="tablist"
          aria-label="Choose hero slide"
          className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5"
        >
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={current === index}
              aria-label={`Go to slide ${index + 1}: ${slide.badge}`}
              onClick={() => api?.scrollTo(index)}
              className={cn(
                "h-2.5 rounded-full transition-all duration-300",
                current === index
                  ? "w-8 bg-brand shadow-[0_0_12px_rgba(199,244,67,0.6)]"
                  : "w-2.5 bg-white/35 hover:bg-white/70"
              )}
            />
          ))}
        </div>
      </Carousel>
    </section>
  );
}

export default HeroSlider;