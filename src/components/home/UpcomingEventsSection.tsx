import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, SparklesIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import UpcomingEventsGrid, { EventItem } from "./UpcomingEventsGrid";

async function getUpcomingEvents(): Promise<EventItem[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/events?limit=6&upcoming=true`,
      {
        cache: "no-store",
      }
    );

    if (!res.ok) return [];
    const data: EventItem[] = await res.json();
    return data.slice(0, 6);
  } catch {
    return [];
  }
}

export default async function UpcomingEventsSection() {
  const events = await getUpcomingEvents();

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/20 text-foreground text-xs font-semibold mb-4">
              <HugeiconsIcon icon={SparklesIcon} size={15} />
              <span>Join a Cause Near You</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Recent Upcoming Events
            </h2>
            <p className="mt-3 text-muted-foreground text-base sm:text-lg">
              Discover community-driven initiatives happening soon and step up
              to make a real impact.
            </p>
          </div>

          <Button
            variant="outline"
            className="rounded-full px-6 py-5 font-semibold border-border hover:bg-brand hover:text-black transition-colors w-fit"
          >
            <Link href="/upcoming-events" className="flex items-center gap-2">
              <span>View All Events</span>
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
            </Link>
          </Button>
        </div>

        {/* Empty State or Responsive Grid / Mobile Carousel */}
        {events.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border p-12 text-center bg-card">
            <p className="text-lg font-semibold text-foreground">
              No upcoming events found right now.
            </p>
            <p className="text-sm text-muted-foreground mt-1 mb-6">
              Be the first to organize a social initiative for your community!
            </p>
            <Button
              className="rounded-full bg-brand text-black hover:bg-brand/90 font-semibold px-6"
            >
              <Link href="/create-event">Create an Event</Link>
            </Button>
          </div>
        ) : (
          <UpcomingEventsGrid events={events} />
        )}
      </div>
    </section>
  );
}