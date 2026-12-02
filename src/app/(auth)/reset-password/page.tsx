import { headers } from "next/headers";
import ResetPasswordForm from "../_components/reset-password-form";
import { auth } from "@/lib/auth";

export default async function Page() {

  const session = await auth.api.getSession({
    headers: await headers()
  })

  const token = session?.session.token
  
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <ResetPasswordForm token={token} />
      </div>
    </div>
  );
}
