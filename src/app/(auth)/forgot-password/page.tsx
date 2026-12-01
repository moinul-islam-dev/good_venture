"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useState } from "react"
import { auth } from "@/lib/auth"
import { requestPasswordReset } from "@/lib/actions/auth-actions";


export default function Component() {

    const [formData, setFormData] = useState({
        email: ""
    });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (field: keyof typeof formData, value: string) => {

        setFormData((prev) => ({
            ...prev,
            [field]: value
        }));

        if (error) setError("");
    }

    const handlerequestPasswordReset = async (e?: React.FormEvent<HTMLFormElement>) => {

        if (e) e?.preventDefault();

        const email = formData.email.trim();

        if (!email) {
            setError(("Please enter your email address."));
            return;
        }

        if (isSubmitting) return;

        setError("");
        setIsSubmitting(true);

        try {

            const res = await requestPasswordReset(email)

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
            setIsSubmitting(false);
        }


    }

    return (
        <Card className="mx-auto max-w-sm">
            <CardHeader className="space-y-1">
                <CardTitle className="text-2xl font-bold">Forgot Password</CardTitle>
                <CardDescription>
                    Enter your email below to receive a password reset link
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form className="space-y-4" onSubmit={handlerequestPasswordReset}>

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
                        <Label htmlFor="email">Email</Label>

                        <Input
                            id="email"
                            type="email"
                            name="email"
                            value={formData.email}
                            placeholder="m@example.com"
                            onChange={(e) => handleChange("email", e.target.value)}
                            required
                            disabled={isSubmitting}
                        />

                        <p className="text-sm text-gray-500">
                            A password reset link will be sent to the provided email address.
                        </p>
                    </div>

                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? "Sending..." : "Send Reset Link"}
                    </Button>

                </form>

                <div className="mt-4 text-center text-sm">
                    Remembered your password?{" "}
                    <Link href="#" className="underline" prefetch={false}>
                        Go back to login
                    </Link>
                </div>
            </CardContent>
        </Card>
    )
}