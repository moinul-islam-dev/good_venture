"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  Location01Icon,
  AddCircleIcon,
  PencilEdit02Icon,
  Delete02Icon,
  UserMultiple02Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

const eventTypes = [
  "Cleanup Drive",
  "Tree Plantation",
  "Donation",
  "Food Distribution",
  "Winter Relief",
] as const;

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

function getTomorrowDateString() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
}

export default function ManageEventsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Update Modal State
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState<string>("Cleanup Drive");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [description, setDescription] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [updating, setUpdating] = useState(false);

  // Delete Confirmation State
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const minDate = getTomorrowDateString();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user?.email) {
      router.push("/login");
      return;
    }

    const fetchMyEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          setError("Authentication failed. Please login again.");
          return;
        }

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/my-events/${encodeURIComponent(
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
          setError(data.message || data.msg || "Failed to load your events.");
          return;
        }

        setEvents(data);
      } catch {
        setError("Something went wrong while fetching your events.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyEvents();
  }, [session, isPending, router]);

  // Open Edit Modal & Prefill Data
  const handleOpenEdit = (event: EventItem) => {
    setEditingEvent(event);
    setTitle(event.title);
    setEventType(event.eventType);
    setEventDate(event.eventDate);
    setLocation(event.location);
    setThumbnailUrl(event.thumbnailUrl);
    setDescription(event.description);
    setUpdateError("");
  };

  // Submit Updated Event
  const handleUpdateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingEvent || !session?.user?.email) return;

    setUpdateError("");

    if (!eventDate || eventDate < minDate) {
      setUpdateError("Please select a future date (starting from tomorrow).");
      return;
    }

    if (
      !title.trim() ||
      !location.trim() ||
      !description.trim() ||
      !thumbnailUrl.trim()
    ) {
      setUpdateError("Please fill in all required fields.");
      return;
    }

    try {
      setUpdating(true);

      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        setUpdateError("Authentication failed. Please login again.");
        return;
      }

      // organizerEmail is derived from the verified JWT on the server.
      const updatedPayload = {
        title: title.trim(),
        eventType,
        eventDate,
        location: location.trim(),
        thumbnailUrl: thumbnailUrl.trim(),
        description: description.trim(),
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/events/${editingEvent._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenData.token}`,
          },
          body: JSON.stringify(updatedPayload),
        }
      );

      if (res.status === 401) {
        toast.error("Your session expired. Please log in again.");
        router.push("/login");
        return;
      }

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setUpdateError(data.message || data.msg || "Failed to update event.");
        return;
      }

      // লোকাল স্টেট সাথে সাথে আপডেট করা
      setEvents((prev) =>
        prev.map((item) =>
          item._id === editingEvent._id ? { ...item, ...updatedPayload } : item
        )
      );

      toast.success("Event updated successfully!");
      setEditingEvent(null);
    } catch {
      setUpdateError("Something went wrong. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  // Confirm & Delete Event
  const handleConfirmDelete = async () => {
    if (!deletingEvent || !session?.user?.email) return;

    try {
      setDeleting(true);

      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        toast.error("Authentication failed. Please login again.");
        return;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/events/${deletingEvent._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
        }
      );

      if (res.status === 401) {
        toast.error("Your session expired. Please log in again.");
        router.push("/login");
        return;
      }

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data.message || data.msg || "Failed to delete event.");
        return;
      }

      setEvents((prev) =>
        prev.filter((item) => item._id !== deletingEvent._id)
      );
      toast.success("Event deleted successfully!");
      setDeletingEvent(null);
    } catch {
      toast.error("Something went wrong while deleting the event.");
    } finally {
      setDeleting(false);
    }
  };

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
                className="h-[420px] rounded-3xl border border-border bg-card overflow-hidden animate-pulse"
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
              <HugeiconsIcon icon={Calendar03Icon} size={15} />
              <span>Organizer Dashboard</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
              Manage Events
            </h1>
            <p className="mt-3 text-muted-foreground text-base sm:text-lg">
              View, update, or remove the social service events you have created.
            </p>
          </div>

          <Button
            className="rounded-full bg-brand text-black hover:bg-brand/90 font-semibold px-6 py-5 w-fit"
          >
            <Link href="/create-event" className="flex items-center gap-2">
              <HugeiconsIcon icon={AddCircleIcon} size={18} />
              <span>Create New Event</span>
            </Link>
          </Button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-8 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm font-medium text-destructive">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!error && events.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border p-12 sm:p-16 text-center bg-card">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/20 text-foreground">
              <HugeiconsIcon icon={Calendar03Icon} size={28} />
            </div>
            <h2 className="text-xl font-bold text-foreground">
              No events created yet
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-2 mb-6 max-w-md mx-auto">
              You haven&apos;t organized any community events yet. Create your
              first event to bring volunteers together!
            </p>
            <Button

              className="rounded-full bg-brand text-black hover:bg-brand/90 font-semibold px-7 py-5"
            >
              <Link href="/create-event">Create Your First Event</Link>
            </Button>
          </div>
        ) : (
          /* Created Events Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {events.map((event) => {
              const badgeClass =
                categoryBadgeStyles[event.eventType] || "bg-brand text-black";
              const joinedCount = event.members?.length ?? 0;

              return (
                <article
                  key={event._id}
                  className="group flex flex-col justify-between rounded-3xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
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

                      <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/75 text-white text-xs font-semibold backdrop-blur-sm">
                        <HugeiconsIcon icon={UserMultiple02Icon} size={14} />
                        <span>{joinedCount} Joined</span>
                      </span>
                    </div>

                    {/* Body */}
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

                      <h2 className="text-xl font-bold text-foreground line-clamp-2">
                        {event.title}
                      </h2>

                      <p className="mt-2.5 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {event.description}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons: Update & Delete */}
                  <div className="px-6 pb-6 pt-2 flex items-center gap-3">
                    <Button
                      type="button"
                      onClick={() => handleOpenEdit(event)}
                      className="flex-1 rounded-2xl bg-brand text-black hover:bg-brand/90 font-semibold py-5 cursor-pointer"
                    >
                      <HugeiconsIcon
                        icon={PencilEdit02Icon}
                        size={17}
                        className="mr-1.5"
                      />
                      <span>Update</span>
                    </Button>

                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => setDeletingEvent(event)}
                      className="flex-1 rounded-2xl font-semibold py-5 cursor-pointer"
                    >
                      <HugeiconsIcon
                        icon={Delete02Icon}
                        size={17}
                        className="mr-1.5"
                      />
                      <span>Delete</span>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= UPDATE EVENT MODAL ================= */}
      {editingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-border">
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Update Event
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Modify details for your scheduled social service event.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditingEvent(null)}
                className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={20} />
              </button>
            </div>

            {updateError && (
              <div className="mb-5 rounded-2xl border border-destructive/40 bg-destructive/10 p-3.5 text-sm font-medium text-destructive">
                {updateError}
              </div>
            )}

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-title"
                  className="block text-sm font-semibold text-foreground mb-1.5"
                >
                  Event Title
                </label>
                <Input
                  id="edit-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-11 rounded-2xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-eventType"
                    className="block text-sm font-semibold text-foreground mb-1.5"
                  >
                    Event Type
                  </label>
                  <select
                    id="edit-eventType"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="h-11 w-full rounded-2xl border border-input bg-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {eventTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="edit-eventDate"
                    className="block text-sm font-semibold text-foreground mb-1.5"
                  >
                    Event Date (Future Only)
                  </label>
                  <Input
                    id="edit-eventDate"
                    type="date"
                    required
                    min={minDate}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="h-11 rounded-2xl"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-location"
                  className="block text-sm font-semibold text-foreground mb-1.5"
                >
                  Location
                </label>
                <Input
                  id="edit-location"
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="h-11 rounded-2xl"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-thumbnailUrl"
                  className="block text-sm font-semibold text-foreground mb-1.5"
                >
                  Thumbnail Image URL
                </label>
                <Input
                  id="edit-thumbnailUrl"
                  type="url"
                  required
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  className="h-11 rounded-2xl"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-description"
                  className="block text-sm font-semibold text-foreground mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="edit-description"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-2xl border border-input bg-background p-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingEvent(null)}
                  className="rounded-2xl px-6 py-5 font-semibold cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updating}
                  className="rounded-2xl bg-brand text-black hover:bg-brand/90 px-7 py-5 font-semibold cursor-pointer"
                >
                  {updating ? "Saving Changes..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {deletingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-2xl">
            <h2 className="text-xl font-bold text-foreground">
              Delete this event?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Are you sure you want to delete{" "}
              <strong className="text-foreground">
                &ldquo;{deletingEvent.title}&rdquo;
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                onClick={() => setDeletingEvent(null)}
                className="rounded-2xl px-5 py-5 font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-2xl px-6 py-5 font-semibold cursor-pointer"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}