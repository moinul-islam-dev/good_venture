"use client";
/**
 * v0 by Vercel.
 * @see https://v0.app/t/I5aIqrsDw2a
 * Documentation: https://v0.app/docs#integrating-generated-code-into-your-nextjs-app
 */
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { FaEye, FaEyeSlash } from "react-icons/fa"
import { useState } from "react"
import { resetUserPassword } from "@/lib/actions/auth-actions";

type FormFields = {
    newPassword: string,
    confirmNewPassword: string
}

export default function ResetPasswordForm({ token }: { token: string }) {

    const [formData, setFormData] = useState<FormFields>({
        newPassword: "",
        confirmNewPassword: ""
    })
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    const handleChange = (field: keyof typeof formData, value: string) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value
        }))

        if (error) setError("")
    }

    const handleUpdatePassword = async (e?: React.FormEvent<HTMLFormElement>) => {

        e?.preventDefault();

        if (isLoading) return;

        const trimmedNewPassword = formData.newPassword.trim();
        const trimmedConfirmNewPassword = formData.confirmNewPassword.trim();

        if (!trimmedNewPassword || !trimmedConfirmNewPassword) {

            if (!trimmedNewPassword) setError("Please Enter New Password.");

            if (!trimmedConfirmNewPassword) setError("Please Confirm New Password.");

            

            return;
        }

        setError("");
        setIsLoading(true);

        try {

            const res = await resetUserPassword({
                newPassword: trimmedNewPassword,
                token
            })

            if (!res.success) {
                setError(res.message ?? "Could not send reset link.");
                return;
            }

            setSuccess(res.message ?? "Research link sent - check your email.")

        }

        catch (err) {
            console.error("Password reset error:", err);
            setError("Something went wrong. Please try again.");
        }

        finally {
            setIsLoading(false);
        }

    }

    return (
        <div className="mx-auto max-w-md space-y-6">

            <div className="space-y-2 text-center">
                <h1 className="text-3xl font-bold">Reset Password</h1>

                <p className="text-gray-500 dark:text-gray-400">
                    Enter your new password below.
                </p>
            </div>

            <form className="space-y-4" onSubmit={handleUpdatePassword}>

                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}
                {success && (
                    <p className="text-sm text-green-600">
                        {success}
                    </p>
                )}

                <div className="space-y-2">

                    <Label htmlFor="new-password">New Password</Label>

                    <div className="relative">

                        <Input
                            id="new-password"
                            name="newPassword"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            onChange={(e) => handleChange("newPassword", e.target.value)}
                            minLength={8}
                            placeholder="Enter your new  password. "
                            className="pr-10"
                            required
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword((visible) => !visible)}
                            disabled={isLoading}
                            aria-label={
                                showPassword ? "Hide password" : "Show password"
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                            tabIndex={-1}
                        >
                            {showPassword ? (
                                <FaEyeSlash className="size-4" />
                            ) : (
                                <FaEye className="size-4" />
                            )}
                        </button>

                    </div>

                </div>


                <div className="space-y-2">

                    <Label htmlFor="confirm-password">Confirm Password</Label>

                    <div className="relative">

                        <Input
                            id="confirm-password"
                            name="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm your new  password. "
                            onChange={(e) => handleChange("confirmNewPassword", e.target.value)}
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />

                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword((visible) => !visible)}
                            disabled={isLoading}
                            aria-label={
                                showConfirmPassword ? "Hide password" : "Show password"
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                            tabIndex={-1}
                        >
                            {showConfirmPassword ? (
                                <FaEyeSlash className="size-4" />
                            ) : (
                                <FaEye className="size-4" />
                            )}
                        </button>

                    </div>

                </div>

                <Button type="submit" className="w-full">
                    Reset Password
                </Button>

            </form>
        </div>
    )
}