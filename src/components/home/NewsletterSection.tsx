import { HugeiconsIcon } from "@hugeicons/react";
import {
  Mail01Icon,
  Notification03Icon,
  CheckmarkCircle02Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function NewsletterSection() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card p-8 sm:p-12 lg:p-16 shadow-sm">
          {/* Decorative Pastel Blobs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-note-purple/30 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-note-lime text-foreground text-xs font-bold">
                <HugeiconsIcon icon={Notification03Icon} size={15} />
                <span>Weekly Volunteer Digest</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight">
                Never Miss a Chance to Make a Difference
              </h2>

              <p className="text-muted-foreground text-base sm:text-lg max-w-xl leading-relaxed">
                Subscribe to our newsletter for weekly updates on upcoming
                relief drives, local cleanups, and community impact stories
                straight to your inbox.
              </p>

              {/* Trust Badges */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    size={16}
                    className="text-primary"
                  />
                  <span>Weekly event alerts</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    size={16}
                    className="text-primary"
                  />
                  <span>Zero spam, unsubscribe anytime</span>
                </div>
              </div>
            </div>

            {/* Right Subscription Box */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-border bg-background/80 backdrop-blur-sm p-6 sm:p-7 shadow-sm">
                <label
                  htmlFor="newsletter-email"
                  className="block text-sm font-semibold text-foreground mb-2.5"
                >
                  Email Address
                </label>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <HugeiconsIcon
                      icon={Mail01Icon}
                      size={18}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                    />
                    <Input
                      id="newsletter-email"
                      type="email"
                      placeholder="you@example.com"
                      className="h-12 pl-10 rounded-2xl bg-background border-border text-sm"
                    />
                  </div>

                  <Button
                    type="button"
                    className="h-12 px-6 rounded-2xl bg-brand text-black hover:bg-brand/90 font-semibold shrink-0 cursor-pointer"
                  >
                    <span>Subscribe</span>
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={17}
                      className="ml-1.5"
                    />
                  </Button>
                </div>

                <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                  Join 2,400+ active volunteers staying connected with local
                  causes across Bangladesh.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}