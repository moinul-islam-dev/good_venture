import { Suspense } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { LoginForm } from "../_components/login-form";

function LoginFormSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="space-y-2">
          {/* CardTitle placeholder */}
          <div className="h-6 w-44 animate-pulse rounded-md bg-muted" />
          {/* CardDescription placeholder */}
          <div className="h-4 w-64 animate-pulse rounded-md bg-muted" />
        </CardHeader>

        <CardContent>
          <div className="flex flex-col gap-5">
            {/* Email Field */}
            <div className="space-y-2">
              <div className="h-4 w-12 animate-pulse rounded bg-muted" />
              <div className="h-9 w-full animate-pulse rounded-md bg-muted" />
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                <div className="h-4 w-32 animate-pulse rounded bg-muted" />
              </div>
              <div className="h-9 w-full animate-pulse rounded-md bg-muted" />
            </div>

            {/* Submit Button & Social Logins */}
            <div className="flex flex-col gap-3 pt-1">
              <div className="h-9 w-full animate-pulse rounded-md bg-muted" />

              <Separator className="my-4 h-px bg-gray-200" />

              <div className="h-9 w-full animate-pulse rounded-md bg-muted" />
              <div className="h-9 w-full animate-pulse rounded-md bg-muted" />

              {/* Sign up link placeholder */}
              <div className="mx-auto mt-1 h-4 w-48 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface PageProps {
  searchParams: Promise<{ passwordReset?: string }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { passwordReset } = await searchParams;

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={<LoginFormSkeleton />}>
          <LoginForm passwordReset={passwordReset} />
        </Suspense>
      </div>
    </div>
  );
}
