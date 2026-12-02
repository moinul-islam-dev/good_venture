import { headers } from "next/headers";
import ResetPasswordForm from "../_components/reset-password-form";
import { auth } from "@/lib/auth";
import Link from "next/link";

export default async function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <ResetPasswordForm />
      </div>
    </div>
  );
}
