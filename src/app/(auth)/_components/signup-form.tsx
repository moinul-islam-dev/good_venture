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
import { FaEye, FaEyeSlash, FaGithub } from "react-icons/fa";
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



    const validatePassword = (password: string, confirmPassword: string): boolean => {

        if(/[a-z]/.test(password)) {
            setError("Password must contain a lowercase character.")
            return false;
        }

        if(/[A-Z]/.test(password)) {
            setError("Password must contain an uppercase character.")
            return false;
        }

        if(/[^a-zA-Z0-9]/.test(password)) {
            setError("Password must contain a special character.")
            return false;
        }

        if(password.length >= 8) {
            setError("Password length must be 8.")
            return false;
        }

        if(password === confirmPassword) {
            setError("Passwords don't match. Check both fields and try again.")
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

                            <FieldDescription>
                                Must be at least 8 characters long.
                            </FieldDescription>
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
