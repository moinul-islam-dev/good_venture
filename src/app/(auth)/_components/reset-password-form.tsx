"use client";
/**
 * v0 by Vercel.
 * @see https://v0.app/t/I5aIqrsDw2a
 * Documentation: https://v0.app/docs#integrating-generated-code-into-your-nextjs-app
 */
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { FaCheckCircle, FaEye, FaEyeSlash } from "react-icons/fa"
import { useState } from "react"
import { resetUserPassword } from "@/lib/actions/auth-actions";
import { useSearchParams } from "next/navigation";

type FormFields = {
    newPassword: string,
    confirmNewPassword: string
}

export default function ResetPasswordForm() {

    const [formData, setFormData] = useState<FormFields>({
        newPassword: "",
        confirmNewPassword: ""
    })


    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const urlError = searchParams.get("error");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    const [error, setError] = useState(
        urlError === "INVALID_TOKEN"
            ? "This password reset link is invalid or has expired."
            : ""
    );

    const [success, setSuccess] = useState("")

    const handleChange = (field: keyof typeof formData, value: string) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value
        }))

        if (error) setError("")
    }


    const passwordRules = [
        {
            label: "A minimum of 8 characters",
            isValid: formData.newPassword.length >= 8,
        },
        {
            label: "Lower and uppercase letters",
            isValid: /[a-z]/.test(formData.newPassword) && /[A-Z]/.test(formData.newPassword),
        },
        {
            label: "At least 1 number",
            isValid: /[0-9]/.test(formData.newPassword),
        },
        {
            label: "At least 1 symbol",
            isValid: /[^a-zA-Z0-9]/.test(formData.newPassword),
        },
    ];

    // ২. পাসওয়ার্ড স্ট্রেংথ ক্যালকুলেশন
    const passedCount = passwordRules.filter((rule) => rule.isValid).length;

    const getStrengthDetails = () => {
        if (formData.newPassword.length === 0) {
            return { label: "", color: "bg-muted", width: "w-0" };
        }
        switch (passedCount) {
            case 0:
            case 1:
                return { label: "Weak", color: "bg-red-500", width: "w-1/4" };
            case 2:
                return { label: "Fair", color: "bg-amber-500", width: "w-2/4" };
            case 3:
                return { label: "Good", color: "bg-blue-500", width: "w-3/4" };
            case 4:
                return { label: "Very Strong", color: "bg-emerald-600", width: "w-full" };
            default:
                return { label: "", color: "bg-muted", width: "w-0" };
        }
    };

    const strength = getStrengthDetails();

    // Bug fix of validatePassword
    const validatePassword = (password: string, confirmPassword: string): boolean => {
        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return false;
        }
        if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
            setError("Password must contain both lowercase and uppercase letters.");
            return false;
        }
        if (!/[0-9]/.test(password)) {
            setError("Password must contain at least 1 number.");
            return false;
        }
        if (!/[^a-zA-Z0-9]/.test(password)) {
            setError("Password must contain at least 1 symbol.");
            return false;
        }
        if (password !== confirmPassword) {
            setError("Passwords don't match. Check both fields and try again.");
            return false;
        }

        return true;
    };

    const handleUpdatePassword = async (e?: React.FormEvent<HTMLFormElement>) => {

        e?.preventDefault();
        setError("");

        if (isLoading) return;

        if (!token) {
            setError(
                "Missing reset token. Please request a new password reset link."
            );
            return;
        }

        const trimmedNewPassword = formData.newPassword.trim();
        const trimmedConfirmNewPassword = formData.confirmNewPassword.trim();

        if (!trimmedNewPassword || !trimmedConfirmNewPassword) {

            if (!trimmedNewPassword) setError("Please Enter New Password.");

            if (!trimmedConfirmNewPassword) setError("Please Confirm New Password.");

            return;
        }

        const isPasswordValid = validatePassword(
            formData.newPassword,
            formData.confirmNewPassword
        )

        if (!isPasswordValid) return

        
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

                    {/* Password Strength Bar এবং Tick Mark Checklist */}
                    <div className="mt-3 space-y-3">
                        {/* Strength Header & Progress Bar */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">
                                    Password strength
                                </span>
                                <span className="font-medium text-foreground">
                                    {strength.label}
                                </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                    className={`h-full transition-all duration-300 ${strength.color} ${strength.width}`}
                                />
                            </div>
                        </div>

                        {/* Validation Checklist */}
                        <ul className="space-y-2 text-xs">
                            {passwordRules.map((rule, index) => (
                                <li
                                    key={String(index)}
                                    className="flex items-center gap-2 transition-colors duration-200"
                                >
                                    <FaCheckCircle
                                        className={`size-4 shrink-0 transition-colors duration-200 ${rule.isValid
                                                ? "text-emerald-600"
                                                : "text-muted-foreground/35"
                                            }`}
                                    />
                                    <span
                                        className={
                                            rule.isValid
                                                ? "text-foreground font-medium"
                                                : "text-muted-foreground"
                                        }
                                    >
                                        {rule.label}
                                    </span>
                                </li>
                            ))}
                        </ul>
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