import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  Calendar03Icon,
  Location01Icon,
  Mail01Icon,
  UserMultiple02Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import JoinEventButton from "@/components/events/JoinEventButton";

interface EventDetails {
  _id: string;
  title: string;
  eventType: string;
  eventDate: string;
  location: string;
  thumbnailUrl: string;
  description: string;
  organizerEmail: string;
  members?: string[];
  createdAt?: string;
}

const categoryBadgeStyles: Record<string, string> = {
  "Winter Relief": "bg-note-purple text-foreground",
  "Food Distribution": "bg-note-amber text-foreground",
  "Cleanup Drive": "bg-note-lime text-foreground",
  "Tree Plantation": "bg-note-lime text-foreground",
  Donation: "bg-note-peach text-foreground",
};

function formatFullDate(dateStr: string) {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

async function getEventById(id: string): Promise<EventDetails | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/events/${id}`,
      {
        cache: "no-store",
      }
    );

    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export default async function EventDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) {
    notFound();
  }

  const badgeClass =
    categoryBadgeStyles[event.eventType] || "bg-brand text-black";
  const today = new Date().toISOString().split("T")[0];
  const isPastEvent = event.eventDate < today;
  const volunteerCount = event.members?.length ?? 0;

  return (
    <main className="min-h-screen py-10 md:py-16 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        {/* Back Navigation */}
        <div className="mb-6">
          <Link
            href="/upcoming-events"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={17} />
            <span>Back to Upcoming Events</span>
          </Link>
        </div>

        {/* Hero Banner Image */}
        <div className="relative h-64 sm:h-80 md:h-[420px] w-full overflow-hidden rounded-[2rem] border border-border bg-muted shadow-sm mb-8">
          <Image
            src={event.thumbnailUrl}
            alt={event.title}
            width={1200}
            height={700}
            priority
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

          <div className="absolute top-5 left-5 flex flex-wrap items-center gap-2.5">
            <span
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-sm ${badgeClass}`}
            >
              {event.eventType}
            </span>

            {isPastEvent && (
              <span className="px-3.5 py-1.5 rounded-full bg-black/80 text-white text-xs font-semibold">
                Completed
              </span>
            )}
          </div>
        </div>

        {/* Content & Action Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Title & Description */}
          <div className="lg:col-span-8 space-y-6">
            <div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight">
                {event.title}
              </h1>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <HugeiconsIcon
                  icon={SparklesIcon}
                  size={15}
                  className="text-primary"
                />
                <span>About This Initiative</span>
              </div>

              <p className="text-foreground/90 text-base leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>
          </div>

          {/* Right Column: Event Info & Join Card */}
          <aside className="lg:col-span-4 rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-sm space-y-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-foreground">
              Event Details
            </h2>

            <div className="space-y-4 text-sm">
              {/* Date */}
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand/20 text-foreground">
                  <HugeiconsIcon icon={Calendar03Icon} size={18} />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Event Date
                  </p>
                  <p className="font-semibold text-foreground mt-0.5">
                    {formatFullDate(event.eventDate)}
                  </p>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-note-purple/50 text-foreground">
                  <HugeiconsIcon icon={Location01Icon} size={18} />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Location
                  </p>
                  <p className="font-semibold text-foreground mt-0.5">
                    {event.location}
                  </p>
                </div>
              </div>

              {/* Organizer */}
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-note-amber/50 text-foreground">
                  <HugeiconsIcon icon={Mail01Icon} size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    Organized By
                  </p>
                  <p className="font-semibold text-foreground mt-0.5 break-all">
                    {event.organizerEmail}
                  </p>
                </div>
              </div>

              {/* Volunteers Count */}
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-note-lime/50 text-foreground">
                  <HugeiconsIcon icon={UserMultiple02Icon} size={18} />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Volunteers Registered
                  </p>
                  <p className="font-semibold text-foreground mt-0.5">
                    {volunteerCount}{" "}
                    {volunteerCount === 1 ? "Volunteer" : "Volunteers"}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-border">
              <JoinEventButton
                eventId={event._id}
                organizerEmail={event.organizerEmail}
                initialMembers={event.members}
                isPastEvent={isPastEvent}
              />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}