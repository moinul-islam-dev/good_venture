import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { CreateEventForm } from "./CreateEventForm";

export default async function CreateEventPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="min-h-[calc(100vh-5rem)] w-full bg-background py-10 sm:py-14">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <CreateEventForm organizerEmail={session.user.email} />
      </div>
    </main>
  );
}