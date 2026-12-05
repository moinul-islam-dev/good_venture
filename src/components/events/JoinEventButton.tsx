"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckmarkCircle02Icon,
  Login01Icon,
  Ticket01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

interface JoinEventButtonProps {
  eventId: string;
  organizerEmail: string;
  initialMembers?: string[];
  isPastEvent: boolean;
}

export default function JoinEventButton({
  eventId,
  organizerEmail,
  initialMembers = [],
  isPastEvent,
}: JoinEventButtonProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [members, setMembers] = useState<string[]>(initialMembers);
  const [joining, setJoining] = useState(false);

  const userEmail = session?.user?.email;
  const normalizedUserEmail = userEmail?.toLowerCase();

  const isOrganizer = Boolean(
    normalizedUserEmail &&
    normalizedUserEmail === organizerEmail.toLowerCase()
  );

  const hasJoined = Boolean(
    normalizedUserEmail &&
    members.some((member) => member.toLowerCase() === normalizedUserEmail)
  );

  const handleJoin = async () => {
    // ১. লগইন না থাকলে লগইন পেজে পাঠানো
    if (!userEmail) {
      toast.error("Please log in first to join this event.");
      router.push("/login");
      return;
    }

    try {
      setJoining(true);

      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        toast.error("Authentication failed. Please log in again.");
        router.push("/login");
        return;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/events/${eventId}/join`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
        }
      );

      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        toast.error("Your session expired. Please log in again.");
        router.push("/login");
        return;
      }

      if (!res.ok) {
        toast.error(data.message || data.msg || "Failed to join event.");
        return;
      }

      const email = userEmail.toLowerCase();

      setMembers((prev) =>
        prev.some((member) => member.toLowerCase() === email)
          ? prev
          : [...prev, email]
      );

      toast.success("You have successfully joined this event!");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setJoining(false);
    }
  };

  if (isPending) {
    return (
      <div className="h-12 w-full rounded-2xl bg-muted animate-pulse" />
    );
  }

  // ইভেন্টের তারিখ পার হয়ে গেলে
  if (isPastEvent) {
    return (
      <Button
        type="button"
        disabled
        className="w-full h-12 rounded-2xl font-semibold"
      >
        Event Completed
      </Button>
    );
  }

  // ইউজার নিজেই যদি ইভেন্টের অর্গানাইজার হন
  if (isOrganizer) {
    return (
      <div className="space-y-2.5">
        <Button
          type="button"
          disabled
          variant="secondary"
          className="w-full h-12 rounded-2xl font-semibold"
        >
          <HugeiconsIcon
            icon={UserCircleIcon}
            size={18}
            className="mr-2"
          />
          <span>You are the Organizer</span>
        </Button>
        <p className="text-xs text-center text-muted-foreground">
          Total Volunteers Joined:{" "}
          <strong className="text-foreground">{members.length}</strong>
        </p>
      </div>
    );
  }

  // ইউজার ইতিমধ্যে জয়েন করে থাকলে
  if (hasJoined) {
    return (
      <div className="space-y-2.5">
        <Button
          type="button"
          disabled
          className="w-full h-12 rounded-2xl bg-note-lime text-foreground font-bold opacity-100"
        >
          <HugeiconsIcon
            icon={CheckmarkCircle02Icon}
            size={19}
            className="mr-2"
          />
          <span>Already Joined</span>
        </Button>
        <p className="text-xs text-center text-muted-foreground">
          You&apos;re registered along with{" "}
          <strong className="text-foreground">{members.length}</strong>{" "}
          {members.length === 1 ? "volunteer" : "volunteers"}.
        </p>
      </div>
    );
  }

  // লগইন না করা ভিজিটর হলে
  if (!userEmail) {
    return (
      <div className="space-y-2.5">
        <Button
          type="button"
          onClick={() => router.push("/login")}
          className="w-full h-12 rounded-2xl bg-brand text-black hover:bg-brand/90 font-semibold cursor-pointer"
        >
          <HugeiconsIcon icon={Login01Icon} size={18} className="mr-2" />
          <span>Log in to Join Event</span>
        </Button>
        <p className="text-xs text-center text-muted-foreground">
          <strong className="text-foreground">{members.length}</strong>{" "}
          {members.length === 1 ? "volunteer has" : "volunteers have"} joined so
          far.
        </p>
      </div>
    );
  }

  // লগইন করা সাধারণ ভলান্টিয়ার হলে
  return (
    <div className="space-y-2.5">
      <Button
        type="button"
        disabled={joining}
        onClick={handleJoin}
        className="w-full h-12 rounded-2xl bg-brand text-black hover:bg-brand/90 font-semibold cursor-pointer"
      >
        <HugeiconsIcon icon={Ticket01Icon} size={18} className="mr-2" />
        <span>{joining ? "Joining Event..." : "Join Event"}</span>
      </Button>
      <p className="text-xs text-center text-muted-foreground">
        <strong className="text-foreground">{members.length}</strong>{" "}
        {members.length === 1 ? "volunteer has" : "volunteers have"} joined so
        far.
      </p>
    </div>
  );
}