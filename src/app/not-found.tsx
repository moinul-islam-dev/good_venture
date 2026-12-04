import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon,
  Calendar03Icon,
  Compass01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-background px-4 py-16 sm:px-6 lg:px-8">
      {/* Decorative Pastel Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-brand/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-note-purple/30 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-xl text-center">
        {/* Top Pill */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-note-peach px-4 py-1.5 text-xs font-bold text-foreground shadow-sm">
          <HugeiconsIcon icon={Compass01Icon} size={16} />
          <span>Lost Your Way?</span>
        </div>

        {/* Big 404 Heading */}
        <div className="relative inline-block">
          <h1 className="text-8xl font-extrabold tracking-tighter text-foreground sm:text-9xl">
            4
            <span className="mx-1 inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-brand text-black shadow-md sm:h-24 sm:w-24">
              0
            </span>
            4
          </h1>
        </div>

        <h2 className="mt-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Oops! Page Not Found
        </h2>

        <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
          The page or community event you are looking for might have been
          removed, renamed, or is temporarily unavailable.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <Button
            className="w-full rounded-full bg-brand px-7 py-6 font-semibold text-black hover:bg-brand/90 sm:w-auto"
          >
            <Link href="/" className="flex items-center justify-center gap-2">
              <HugeiconsIcon icon={Home01Icon} size={18} />
              <span>Back to Home</span>
            </Link>
          </Button>

          <Button
            variant="outline"
            className="w-full rounded-full border-border px-7 py-6 font-semibold hover:bg-accent sm:w-auto"
          >
            <Link
              href="/upcoming-events"
              className="flex items-center justify-center gap-2"
            >
              <HugeiconsIcon icon={Calendar03Icon} size={18} />
              <span>Explore Events</span>
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}