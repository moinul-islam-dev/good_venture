import nodemailer, { type Transporter } from "nodemailer";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_URI)

export interface SendEmailProps {
  to: string;
  subject: string;
  text: string
  html: string;
}

export async function sendEmail({
    to,
    subject,
    text,
    html,
}: SendEmailProps) {
    const { data, error } = await resend.emails.send({
        from: "Notes Manager <onboarding@resend.dev>",
        to,
        subject,
        text,
        html,
    });

    if (error) {
        console.error("Email sending failed:", error);
        throw new Error("Failed to send email.");
    }

    return data;
}