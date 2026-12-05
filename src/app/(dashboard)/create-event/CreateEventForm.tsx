"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    AddCircleIcon,
    ArrowLeft02Icon,
    Calendar03Icon,
    Image01Icon,
    Location01Icon,
    Mail01Icon,
    SparklesIcon,
    Tag01Icon,
    TextIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { authClient } from "@/lib/auth-client";

interface CreateEventFormProps {
    organizerEmail: string;
}

const PHOTO_PRESETS = [
    {
        label: "Winter Clothes",
        url: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1200&q=80",
    },
    {
        label: "Blanket Relief",
        url: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80",
    },
    {
        label: "Food Drive",
        url: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
    },
    {
        label: "Tree Plantation",
        url: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
    },
];

// আগামীকালকের তারিখ YYYY-MM-DD ফরম্যাটে বের করার ফাংশন (যাতে আজ বা অতীতের তারিখ সিলেক্ট করা না যায়)
function getTomorrowDateString() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function CreateEventForm({ organizerEmail }: CreateEventFormProps) {
    const router = useRouter();
    const minDate = getTomorrowDateString();

    const [title, setTitle] = React.useState("");
    const [eventType, setEventType] = React.useState("Winter Relief");
    const [eventDate, setEventDate] = React.useState("");
    const [location, setLocation] = React.useState("");
    const [thumbnailUrl, setThumbnailUrl] = React.useState("");
    const [description, setDescription] = React.useState("");

    const [error, setError] = React.useState("");
    const [loading, setLoading] = React.useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (!eventDate || eventDate < minDate) {
            setError("Please select a future date (starting from tomorrow).");
            return;
        }

        setLoading(true);

        try {
            // ১. Better Auth থেকে JWT Token নেওয়া
            const { data: tokenData, error: tokenError } = await authClient.token();

            if (tokenError || !tokenData?.token) {
                setError("Authentication failed. Please login again.");
                return;
            }

            // organizerEmail is derived from the verified JWT on the server.
            const eventData = {
                title: title.trim(),
                eventType,
                eventDate,
                location: location.trim(),
                thumbnailUrl: thumbnailUrl.trim(),
                description: description.trim(),
            };

            // ২. Endpoint হবে "/events" এবং headers-এ Authorization যুক্ত হবে
            const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/events`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${tokenData.token}`,
                },
                body: JSON.stringify(eventData),
            });

            if (res.status === 401) {
                setError("Your session expired. Please log in again.");
                router.push("/login");
                return;
            }

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setError(data.message || data.msg || "Failed to create event.");
                return;
            }

            toast.success("Event created successfully!");
            router.push("/upcoming-events");
            router.refresh();
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-5">
            {/* Top Back Link */}
            <Link
                href="/upcoming-events"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
                <HugeiconsIcon icon={ArrowLeft02Icon} size={17} />
                <span>Back to Upcoming Events</span>
            </Link>

            {/* Main Form Card */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8">
                {/* Header Badge & Title */}
                <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-full bg-note-lime px-3.5 py-1 text-xs font-bold text-foreground">
                        <HugeiconsIcon icon={SparklesIcon} size={14} />
                        <span>Social Service Drive</span>
                    </div>

                    <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                        Create a Community Event
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        Organize a winter clothing distribution, relief effort, or local
                        community support drive.
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                    {/* Event Title */}
                    <div className="space-y-2">
                        <Label htmlFor="title" className="text-sm font-semibold text-foreground">
                            Event Title <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                            <HugeiconsIcon
                                icon={TextIcon}
                                size={17}
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
                            />
                            <Input
                                id="title"
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Winter Clothes Distribution – Mirpur 10, Dhaka"
                                className="h-11 rounded-xl border-input bg-background pl-10 text-sm text-foreground focus-visible:ring-brand"
                            />
                        </div>
                    </div>

                    {/* Event Type & Event Date (2 Columns on Desktop) */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {/* Event Type */}
                        <div className="space-y-2">
                            <Label htmlFor="eventType" className="text-sm font-semibold text-foreground">
                                Event Type <span className="text-destructive">*</span>
                            </Label>
                            <div className="relative">
                                <HugeiconsIcon
                                    icon={Tag01Icon}
                                    size={17}
                                    className="pointer-events-none absolute top-1/2 left-3.5 z-10 -translate-y-1/2 text-muted-foreground"
                                />
                                <Select
                                    value={eventType}
                                    onValueChange={(value) => {
                                        if (value) setEventType(value);
                                    }}
                                >
                                    <SelectTrigger
                                        id="eventType"
                                        className="h-11 w-full rounded-xl border-input bg-background pl-10 text-sm text-foreground focus:ring-brand"
                                    >
                                        <SelectValue placeholder="Select event type" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-border bg-popover text-popover-foreground">
                                        <SelectItem value="Winter Relief">Winter Relief</SelectItem>
                                        <SelectItem value="Donation">Donation</SelectItem>
                                        <SelectItem value="Food Distribution">Food Distribution</SelectItem>
                                        <SelectItem value="Tree Plantation">Tree Plantation</SelectItem>
                                        <SelectItem value="Cleanup Drive">Cleanup Drive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Event Date */}
                        <div className="space-y-2">
                            <Label htmlFor="eventDate" className="text-sm font-semibold text-foreground">
                                Event Date <span className="text-destructive">*</span>
                            </Label>
                            <div className="relative">
                                <HugeiconsIcon
                                    icon={Calendar03Icon}
                                    size={17}
                                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    id="eventDate"
                                    type="date"
                                    required
                                    min={minDate}
                                    value={eventDate}
                                    onChange={(e) => setEventDate(e.target.value)}
                                    className="h-11 rounded-xl border-input bg-background pl-10 text-sm text-foreground focus-visible:ring-brand"
                                />
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                                Dates must be in the future (starting from tomorrow)
                            </p>
                        </div>
                    </div>

                    {/* Location / Venue */}
                    <div className="space-y-2">
                        <Label htmlFor="location" className="text-sm font-semibold text-foreground">
                            Location / Venue <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                            <HugeiconsIcon
                                icon={Location01Icon}
                                size={17}
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
                            />
                            <Input
                                id="location"
                                type="text"
                                required
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="e.g. Mohammadpur Town Hall, Dhaka"
                                className="h-11 rounded-xl border-input bg-background pl-10 text-sm text-foreground focus-visible:ring-brand"
                            />
                        </div>
                    </div>

                    {/* Thumbnail Image URL + Quick Presets */}
                    <div className="space-y-2">
                        <Label htmlFor="thumbnailUrl" className="text-sm font-semibold text-foreground">
                            Thumbnail Image URL <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                            <HugeiconsIcon
                                icon={Image01Icon}
                                size={17}
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
                            />
                            <Input
                                id="thumbnailUrl"
                                type="url"
                                required
                                value={thumbnailUrl}
                                onChange={(e) => setThumbnailUrl(e.target.value)}
                                placeholder="https://images.unsplash.com/photo-..."
                                className="h-11 rounded-xl border-input bg-background pl-10 text-sm text-foreground focus-visible:ring-brand"
                            />
                        </div>

                        {/* Quick Photo Presets */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs text-muted-foreground">
                            <span>Quick photo presets:</span>
                            {PHOTO_PRESETS.map((preset, index) => (
                                <React.Fragment key={preset.label}>
                                    <button
                                        type="button"
                                        onClick={() => setThumbnailUrl(preset.url)}
                                        className="font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-2 transition-colors hover:text-primary dark:hover:text-brand"
                                    >
                                        {preset.label}
                                    </button>
                                    {index < PHOTO_PRESETS.length - 1 && <span>•</span>}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>

                    {/* Event Description */}
                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-sm font-semibold text-foreground">
                            Event Description <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                            id="description"
                            required
                            rows={4}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Explain the purpose of the drive, volunteers required, items being distributed, or tasks to complete..."
                            className="rounded-xl border-input bg-background text-sm text-foreground focus-visible:ring-brand"
                        />
                    </div>

                    {/* Organizer Email Attached (Read-only) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-secondary/70 px-4 py-3 text-xs sm:text-sm">
                        <span className="inline-flex items-center gap-2 font-medium text-muted-foreground">
                            <HugeiconsIcon icon={Mail01Icon} size={16} />
                            Organizer Email attached:
                        </span>
                        <span className="font-bold text-foreground">{organizerEmail}</span>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-destructive">
                            {error}
                        </p>
                    )}

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        disabled={loading}
                        className="h-12 w-full rounded-full bg-brand text-sm font-bold text-brand-foreground shadow-xs transition-all hover:bg-brand/90"
                    >
                        <HugeiconsIcon icon={AddCircleIcon} size={18} className="mr-2" />
                        {loading ? "Creating Event..." : "Create Event"}
                    </Button>
                </form>
            </div>
        </div>
    );
}