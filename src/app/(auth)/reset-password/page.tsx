import { Suspense } from "react";
import ResetPasswordForm from "../_components/reset-password-form";

function ResetPasswordSkeleton() {
  return (
    <div className="mx-auto max-w-md space-y-6">
      {/* Header placeholder */}
      <div className="flex flex-col items-center space-y-2 text-center">
        <div className="h-9 w-52 animate-pulse rounded-md bg-muted" />
        <div className="h-5 w-60 animate-pulse rounded-md bg-muted" />
      </div>

      {/* Form placeholder */}
      <div className="space-y-4">
        {/* New Password Field + Strength Meter + Checklist */}
        <div className="space-y-2">
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          <div className="h-9 w-full animate-pulse rounded-md bg-muted" />

          {/* Strength bar & 4 checklist items */}
          <div className="mt-3 space-y-3">
            <div className="space-y-1.5">
              <div className="h-4 w-28 animate-pulse rounded bg-muted" />
              <div className="h-1.5 w-full animate-pulse rounded-full bg-muted" />
            </div>

            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={String(index)} className="flex items-center gap-2">
                  <div className="size-4 shrink-0 animate-pulse rounded-full bg-muted" />
                  <div className="h-3.5 w-40 animate-pulse rounded bg-muted" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Confirm Password Field */}
        <div className="space-y-2">
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          <div className="h-9 w-full animate-pulse rounded-md bg-muted" />
        </div>

        {/* Submit Button */}
        <div className="h-9 w-full animate-pulse rounded-md bg-muted" />
      </div>
    </div>
  );
}

interface PageProps {
  searchParams: Promise<{
    token?: string;
    error?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;

  const token = typeof params.token === "string" ? params.token : null;
  const error = typeof params.error === "string" ? params.error : null;

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={<ResetPasswordSkeleton />}>
          <ResetPasswordForm token={token} error={error} />
        </Suspense>
      </div>
    </div>
  );
}
