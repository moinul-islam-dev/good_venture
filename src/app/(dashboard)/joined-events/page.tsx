"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  Location01Icon,
  ArrowRight01Icon,
  Ticket01Icon,
  SparklesIcon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

interface EventItem {
  _id: string;
  title: string;
  eventType: string;
  eventDate: string;
  location: string;
  thumbnailUrl: string;
  description: string;
  organizerEmail: string;
  members?: string[];
}

const categoryBadgeStyles: Record<string, string> = {
  "Winter Relief": "bg-note-purple text-foreground",
  "Food Distribution": "bg-note-amber text-foreground",
  "Cleanup Drive": "bg-note-lime text-foreground",
  "Tree Plantation": "bg-note-lime text-foreground",
  Donation: "bg-note-peach text-foreground",
};

function formatEventDate(dateStr: string) {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function JoinedEventsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user?.email) {
      router.push("/login");
      return;
    }

    const fetchJoinedEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          setError("Authentication failed. Please login again.");
          return;
        }

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/joined-events/${encodeURIComponent(
            session.user.email
          )}`,
          {
            headers: {
              Authorization: `Bearer ${tokenData.token}`,
            },
          }
        );

        if (res.status === 401) {
          router.push("/login");
          return;
        }

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          setError(data.message || data.msg || "Failed to load joined events.");
          return;
        }

        // eventDate অনুযায়ী ascending অর্ডারে সর্ট (সামনের তারিখ আগে দেখাবে)
        const sortedEvents = [...data].sort((a: EventItem, b: EventItem) =>
          a.eventDate.localeCompare(b.eventDate)
        );

        setEvents(sortedEvents);
      } catch {
        setError("Something went wrong while fetching your joined events.");
      } finally {
        setLoading(false);
      }
    };

    fetchJoinedEvents();
  }, [session, isPending, router]);

  const today = new Date().toISOString().split("T")[0];

  if (isPending || loading) {
    return (
      <main className="min-h-screen py-12 md:py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 space-y-3">
            <div className="h-7 w-40 rounded-full bg-muted animate-pulse" />
            <div className="h-10 w-72 rounded-2xl bg-muted animate-pulse" />
            <div className="h-5 w-96 max-w-full rounded-xl bg-muted animate-pulse" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-[410px] rounded-3xl border border-border bg-card overflow-hidden animate-pulse"
              >
                <div className="h-52 w-full bg-muted" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-6 w-3/4 bg-muted rounded" />
                  <div className="h-4 w-full bg-muted rounded" />
                  <div className="h-11 w-full bg-muted rounded-2xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen py-12 md:py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/20 text-foreground text-xs font-semibold mb-4">
              <HugeiconsIcon icon={Ticket01Icon} size={15} />
              <span>Your Volunteer Commitments</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
              Joined Events
            </h1>
            <p className="mt-3 text-muted-foreground text-base sm:text-lg">
              All the community service initiatives you have registered for,
              ordered by upcoming event date.
            </p>
          </div>

          <Button
            variant="outline"
            className="rounded-full px-6 py-5 font-semibold border-border hover:bg-brand hover:text-black transition-colors w-fit"
          >
            <Link href="/upcoming-events" className="flex items-center gap-2">
              <HugeiconsIcon icon={SparklesIcon} size={18} />
              <span>Explore More Events</span>
            </Link>
          </Button>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-8 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm font-medium text-destructive">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!error && events.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border p-12 sm:p-16 text-center bg-card">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/20 text-foreground">
              <HugeiconsIcon icon={Ticket01Icon} size={28} />
            </div>
            <h2 className="text-xl font-bold text-foreground">
              You haven&apos;t joined any events yet
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-2 mb-6 max-w-md mx-auto">
              Browse upcoming social drives near you and join as a volunteer to
              start making a difference.
            </p>
            <Button
              className="rounded-full bg-brand text-black hover:bg-brand/90 font-semibold px-7 py-5"
            >
              <Link href="/upcoming-events">Browse Upcoming Events</Link>
            </Button>
          </div>
        ) : (
          /* Joined Events Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {events.map((event) => {
              const badgeClass =
                categoryBadgeStyles[event.eventType] || "bg-brand text-black";
              const isPast = event.eventDate < today;

              return (
                <article
                  key={event._id}
                  className="group flex flex-col justify-between rounded-3xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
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

                      <span
                        className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[11px] font-bold shadow-sm ${isPast
                            ? "bg-muted/95 text-muted-foreground"
                            : "bg-black/80 text-white"
                          }`}
                      >
                        {isPast ? "Completed" : "Upcoming"}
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

                        <div className="flex items-center gap-2">
                          <HugeiconsIcon
                            icon={UserCircleIcon}
                            size={16}
                            className="shrink-0 text-muted-foreground"
                          />
                          <span className="line-clamp-1">
                            Host: {event.organizerEmail}
                          </span>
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
    </main>
  );
}