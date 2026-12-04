"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    Calendar03Icon,
    Location01Icon,
    ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";

export interface EventItem {
    _id: string;
    title: string;
    eventType: string;
    eventDate: string;
    location: string;
    thumbnailUrl: string;
    description: string;
    organizerEmail: string;
}

const categoryBadgeStyles: Record<string, string> = {
    "Winter Relief": "bg-note-purple text-foreground",
    "Food Distribution": "bg-note-amber text-foreground",
    "Cleanup Drive": "bg-note-lime text-foreground",
    "Tree Plantation": "bg-note-lime text-foreground",
    Donation: "bg-note-peach text-foreground",
};

function formatEventDate(dateStr: string) {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function EventCard({ event }: { event: EventItem }) {
    const badgeClass =
        categoryBadgeStyles[event.eventType] || "bg-brand text-black";

    return (
        <article className="group flex h-full flex-col justify-between rounded-3xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-xl md:hover:-translate-y-1 transition-all duration-300">
            <div>
                {/* Event Thumbnail */}
                <div className="relative h-52 w-full overflow-hidden bg-muted">
                    <Image
                        src={event.thumbnailUrl}
                        alt={event.title}
                        width={800}
                        height={450}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span
                        className={`absolute top-4 left-4 px-3.5 py-1 rounded-full text-xs font-bold shadow-sm ${badgeClass}`}
                    >
                        {event.eventType}
                    </span>
                </div>

                {/* Card Body */}
                <div className="p-6">
                    {/* Date & Location */}
                    <div className="flex flex-col gap-2 text-xs font-medium text-muted-foreground mb-3">
                        <div className="flex items-center gap-2 text-foreground">
                            <HugeiconsIcon
                                icon={Calendar03Icon}
                                size={16}
                                className="shrink-0 text-primary"
                            />
                            <span>{formatEventDate(event.eventDate)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <HugeiconsIcon
                                icon={Location01Icon}
                                size={16}
                                className="shrink-0 text-muted-foreground"
                            />
                            <span className="line-clamp-1">{event.location}</span>
                        </div>
                    </div>

                    {/* Event Title */}
                    <h3 className="text-xl font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {event.title}
                    </h3>

                    {/* Short Description */}
                    <p className="mt-2.5 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {event.description}
                    </p>
                </div>
            </div>

            {/* Card Footer */}
            <div className="px-6 pb-6 pt-2">
                <Button
                    className="w-full rounded-2xl bg-brand text-black hover:bg-brand/90 font-semibold py-5"
                >
                    <Link
                        href={`/upcoming-events/${event._id}`}
                        className="flex items-center justify-center gap-2"
                    >
                        <span>View Event</span>
                        <HugeiconsIcon icon={ArrowRight01Icon} size={17} />
                    </Link>
                </Button>
            </div>
        </article>
    );
}

export default function UpcomingEventsGrid({
    events,
}: {
    events: EventItem[];
}) {
    const [emblaRef, emblaApi] = useEmblaCarousel({
        align: "center",
        loop: events.length > 2,
        containScroll: false,
    });

    const [selectedIndex, setSelectedIndex] = useState(0);

    const onSelect = useCallback(() => {
        if (!emblaApi) return;
        setSelectedIndex(emblaApi.selectedScrollSnap());
    }, [emblaApi]);

    useEffect(() => {
        if (!emblaApi) return;
        onSelect();
        emblaApi.on("select", onSelect);
        emblaApi.on("reInit", onSelect);

        return () => {
            emblaApi.off("select", onSelect);
            emblaApi.off("reInit", onSelect);
        };
    }, [emblaApi, onSelect]);

    return (
        <>
            {/* Mobile View: Horizontally Scrollable Center-Focus Carousel */}
            <div className="md:hidden -mx-4">
                <div className="overflow-hidden py-3" ref={emblaRef}>
                    <div className="flex touch-pan-y">
                        {events.map((event, index) => {
                            const isCenter = index === selectedIndex;

                            return (
                                <div
                                    key={event._id}
                                    className="min-w-0 shrink-0 grow-0 basis-[82%] sm:basis-[70%] px-1.5"
                                >
                                    <div
                                        className={`h-full transition-all duration-300 ease-out ${isCenter
                                            ? "scale-100 opacity-100 blur-none"
                                            : "scale-[0.91] opacity-60 blur-[1.5px]"
                                            }`}
                                    >
                                        <EventCard event={event} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Mobile Dot Indicators */}
                <div className="mt-4 flex items-center justify-center gap-2">
                    {events.map((event, index) => (
                        <button
                            key={event._id}
                            type="button"
                            aria-label={`Go to event ${index + 1}`}
                            onClick={() => emblaApi?.scrollTo(index)}
                            className={`h-2 rounded-full transition-all duration-300 ${index === selectedIndex
                                ? "w-6 bg-brand"
                                : "w-2 bg-muted-foreground/30"
                                }`}
                        />
                    ))}
                </div>
            </div>

            {/* Tablet & Desktop View: 2 or 3 Column Grid Layout */}
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-7">
                {events.map((event) => (
                    <EventCard key={event._id} event={event} />
                ))}
            </div>
        </>
    );
}