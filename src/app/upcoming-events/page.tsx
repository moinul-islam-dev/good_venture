import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { AddCircleIcon, SparklesIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import UpcomingEventsBrowser, {
  type EventItem,
} from "./UpcomingEventsBrowser";

async function getAllUpcomingEvents(): Promise<EventItem[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/events?upcoming=true`,
      {
        cache: "no-store",
      }
    );

    if (!res.ok) return [];
    const data: EventItem[] = await res.json();

    // ব্যাকএন্ডে ?upcoming=true না থাকলেও যেন শুধু আজকের পরের ইভেন্ট দেখায় তার সেফটি ফিল্টার
    const today = new Date().toISOString().split("T")[0];
    return data
      .filter((event) => event.eventDate >= today)
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  } catch {
    return [];
  }
}

export default async function UpcomingEventsPage() {
  const upcomingEvents = await getAllUpcomingEvents();

  return (
    <main className="min-h-screen py-12 md:py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/20 text-foreground text-xs font-semibold mb-4">
              <HugeiconsIcon icon={SparklesIcon} size={15} />
              <span>Explore Social Initiatives</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
              All Upcoming Events
            </h1>
            <p className="mt-3 text-muted-foreground text-base sm:text-lg">
              Browse all scheduled community service events, filter by cause,
              and join hands with local organizers.
            </p>
          </div>

          <Button
            className="rounded-full bg-brand text-black hover:bg-brand/90 font-semibold px-6 py-5 w-fit"
          >
            <Link href="/create-event" className="flex items-center gap-2">
              <HugeiconsIcon icon={AddCircleIcon} size={18} />
              <span>Host an Event</span>
            </Link>
          </Button>
        </div>

        {/* Search, Filter & Grid */}
        <UpcomingEventsBrowser initialEvents={upcomingEvents} />
      </div>
    </main>
  );
}