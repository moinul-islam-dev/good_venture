"use client";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { signInSocial, signUp } from "@/lib/actions/auth-actions";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaEye, FaEyeSlash, FaGithub, FaCheckCircle } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";

type Provider = "google" | "github";

type FormFields = {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
};

type PasswordValidationProps = {
    password: string;
    confirmPassword: string;
};

const initialData: FormFields = {
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
};

export function SignupForm({ ...props }: React.ComponentProps<typeof Card>) {
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSocialLoading, setIsSocialLoading] = useState<Provider | null>(null);
    const [formData, setFormData] = useState<FormFields>(initialData);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const isBusy = isSubmitting || isSocialLoading !== null;

    const router = useRouter();

    const handleChange = (field: keyof FormFields, value: string) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));

        if (error) setError("");
    };

    // ১. রিয়েল-টাইম পাসওয়ার্ড রুলস চেক
    const passwordRules = [
        {
            label: "A minimum of 8 characters",
            isValid: formData.password.length >= 8,
        },
        {
            label: "Lower and uppercase letters",
            isValid: /[a-z]/.test(formData.password) && /[A-Z]/.test(formData.password),
        },
        {
            label: "At least 1 number",
            isValid: /[0-9]/.test(formData.password),
        },
        {
            label: "At least 1 symbol",
            isValid: /[^a-zA-Z0-9]/.test(formData.password),
        },
    ];

    // ২. পাসওয়ার্ড স্ট্রেংথ ক্যালকুলেশন
    const passedCount = passwordRules.filter((rule) => rule.isValid).length;

    const getStrengthDetails = () => {
        if (formData.password.length === 0) {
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
    const handleSocialAuth = async (provider: Provider) => {
        // if (isSocialLoading) return;  // ইতিমধ্যে একটা OAuth চলছে? ইগনোর
        if (isBusy) return; // ইতিমধ্যে একটা OAuth চলছে? ইগনোর

        setError("");
        setIsSocialLoading(provider);

        try {
            const res = await signInSocial(provider);

            if (!res.success || !res.url) {
                setError(res.message ?? "Social sign-in failed. Please try again.");
                setIsSocialLoading(null); // fail হলে loading reset
                return;
            }

            // সফল — browser কে OAuth page-এ পাঠাও
            // ⚠️ এখানে setSocialLoading(null) দরকার নেই — page unload হবে

            // router.push(res.url);  // ❌ ভুল — external URL-এ Next router কাজ করবে না
            window.location.href = res.url;

            toast.success("Login successful.");
        } catch (err) {
            console.error("Social sign-in error: ", err);
            setError("Something went wrong. Please try again.");
            setIsSocialLoading(null); // fail হলে loading reset
        }
    };

    const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // if (isSubmitting) return;
        if (isBusy) return;

        const isPasswordValid = validatePassword(
            formData.password,
            formData.confirmPassword
        )

        if(!isPasswordValid) return

        setError("");
        setIsSubmitting(true);

        try {
            const res = await signUp({
                name: formData.name,
                email: formData.email,
                password: formData.password,
            });

            if (!res.success || !res.user) {
                setError("Invalid email or password.");
                return;
            }

            if (res.success && res.message) {
                toast.success(res.message);
            }

            router.replace("/");
            router.refresh();
        } catch (err) {
            console.error("Sign-in error:", err);
            setError("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card {...props}>
            <CardHeader>
                <CardTitle>Create an account</CardTitle>
                <CardDescription>
                    Enter your information below to create your account
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleEmailAuth}>
                    <FieldGroup>
                        {error && (
                            <p role="alert" className="text-sm text-destructive">
                                {error}
                            </p>
                        )}

                        <Field>
                            <FieldLabel htmlFor="name">Full Name</FieldLabel>

                            <Input
                                id="name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={(e) => handleChange("name", e.target.value)}
                                placeholder="John Doe"
                                disabled={isBusy}
                                required
                            />

                        </Field>
                        <Field>
                            <FieldLabel htmlFor="email">Email</FieldLabel>

                            <Input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                placeholder="m@example.com"
                                onChange={(e) => handleChange("email", e.target.value)}
                                disabled={isBusy}
                                required
                            />

                            <FieldDescription>
                                We&apos;ll use this to contact you. We will not share your email
                                with anyone else.
                            </FieldDescription>
                        </Field>
                        
                        <Field>
                            <FieldLabel htmlFor="password">Password</FieldLabel>

                            <div className="relative">
                                <Input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Your password"
                                    value={formData.password}
                                    onChange={(e) => handleChange("password", e.target.value)}
                                    autoComplete="current-password"
                                    minLength={8}
                                    required
                                    disabled={isBusy}
                                    className="pr-10"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword((visible) => !visible)}
                                    disabled={isBusy}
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
                                                className={`size-4 shrink-0 transition-colors duration-200 ${
                                                    rule.isValid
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
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="confirm-password">
                                Confirm Password
                            </FieldLabel>

                            <div className="relative">
                                <Input
                                    id="confirm-password"
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirm-password"
                                    minLength={8}
                                    value={formData.confirmPassword}
                                    placeholder="Confirm your password."
                                    onChange={(e) =>
                                        handleChange("confirmPassword", e.target.value)
                                    }
                                    disabled={isBusy}
                                    className="pr-10"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword((visible) => !visible)}
                                    disabled={isBusy}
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

                            <FieldDescription>Please confirm your password.</FieldDescription>
                        </Field>
                        <FieldGroup>
                            <Field>
                                <Button
                                    type="submit"
                                    disabled={isBusy}
                                >
                                    {isSubmitting ? "Creating account..." : "Create Account"}
                                </Button>

                                <div className="flex flex-col gap-2 mt-4 mb-2">
                                    <Button
                                        variant="outline"
                                        type="button"
                                        onClick={() => handleSocialAuth("google")}
                                        disabled={isBusy}
                                    >
                                        {isSocialLoading === "google"
                                            ? "Redirecting..."
                                            : "Login with Google"}
                                        <FcGoogle />
                                    </Button>

                                    <Button
                                        variant="outline"
                                        type="button"
                                        onClick={() => handleSocialAuth("github")}
                                        disabled={isBusy}
                                    >
                                        {isSocialLoading === "github"
                                            ? "Redirecting..."
                                            : "Login with Github"}
                                        <FaGithub />
                                    </Button>
                                </div>

                                <FieldDescription className="px-6 text-center">
                                    Already have an account? <Link href="/login">Sign in</Link>
                                </FieldDescription>
                            </Field>
                        </FieldGroup>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}
