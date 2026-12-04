"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    Calendar03Icon,
    Location01Icon,
    ArrowRight01Icon,
    Search01Icon,
    FilterHorizontalIcon,
    Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

const eventCategories = [
    "All",
    "Winter Relief",
    "Food Distribution",
    "Cleanup Drive",
    "Tree Plantation",
    "Donation",
] as const;

function formatEventDate(dateStr: string) {
    const date = new Date(`${dateStr}T00:00:00`);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export default function UpcomingEventsBrowser({
    initialEvents,
}: {
    initialEvents: EventItem[];
}) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string>("All");

    const filteredEvents = useMemo(() => {
        return initialEvents.filter((event) => {
            const matchesCategory =
                selectedCategory === "All" || event.eventType === selectedCategory;

            const query = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !query ||
                event.title.toLowerCase().includes(query) ||
                event.location.toLowerCase().includes(query) ||
                event.description.toLowerCase().includes(query);

            return matchesCategory && matchesSearch;
        });
    }, [initialEvents, searchQuery, selectedCategory]);

    const handleResetFilters = () => {
        setSearchQuery("");
        setSelectedCategory("All");
    };

    return (
        <div>
            {/* Search & Filter Controls */}
            <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 mb-10 shadow-sm space-y-5">
                <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                    {/* Search Input */}
                    <div className="relative flex-1 max-w-xl">
                        <HugeiconsIcon
                            icon={Search01Icon}
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                        />
                        <Input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by event title, area, or district..."
                            className="h-12 pl-11 pr-10 rounded-2xl bg-background border-border text-sm"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => setSearchQuery("")}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                                <HugeiconsIcon icon={Cancel01Icon} size={16} />
                            </button>
                        )}
                    </div>

                    {/* Results Count */}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <HugeiconsIcon icon={FilterHorizontalIcon} size={16} />
                        <span>
                            Showing{" "}
                            <strong className="text-foreground">
                                {filteredEvents.length}
                            </strong>{" "}
                            of {initialEvents.length} upcoming events
                        </span>
                    </div>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                    {eventCategories.map((category) => {
                        const isActive = selectedCategory === category;

                        return (
                            <button
                                key={category}
                                type="button"
                                onClick={() => setSelectedCategory(category)}
                                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${isActive
                                        ? "bg-brand text-black shadow-sm"
                                        : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                                    }`}
                            >
                                {category}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Empty / No Match State */}
            {filteredEvents.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-border p-12 sm:p-16 text-center bg-card">
                    <p className="text-xl font-bold text-foreground">
                        No matching upcoming events found
                    </p>
                    <p className="text-sm sm:text-base text-muted-foreground mt-2 mb-6 max-w-md mx-auto">
                        {initialEvents.length === 0
                            ? "There are no scheduled upcoming events at the moment. Start a new community drive!"
                            : "Try adjusting your search keywords or switching the event category filter."}
                    </p>

                    {initialEvents.length === 0 ? (
                        <Button
                            className="rounded-full bg-brand text-black hover:bg-brand/90 font-semibold px-7 py-5"
                        >
                            <Link href="/create-event">Create an Event</Link>
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            onClick={handleResetFilters}
                            variant="outline"
                            className="rounded-full font-semibold px-7 py-5 cursor-pointer"
                        >
                            Reset Filters
                        </Button>
                    )}
                </div>
            ) : (
                /* Events Grid */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                    {filteredEvents.map((event) => {
                        const badgeClass =
                            categoryBadgeStyles[event.eventType] || "bg-brand text-black";

                        return (
                            <article
                                key={event._id}
                                className="group flex flex-col justify-between rounded-3xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                            >
                                <div>
                                    {/* Thumbnail */}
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

                                        <h2 className="text-xl font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                                            {event.title}
                                        </h2>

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
                                            <span>View Event Details</span>
                                            <HugeiconsIcon icon={ArrowRight01Icon} size={17} />
                                        </Link>
                                    </Button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}