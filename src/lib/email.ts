import nodemailer, { type Transporter } from "nodemailer";

export interface SendEmailProps {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

const fromAddress = process.env.EMAIL_FROM;
const smtpPort = Number(process.env.SMTP_PORT ?? 587);

let transporter: Transporter | null = null;

const getTransporter = (): Transporter => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!fromAddress || !host || !user || !pass) {
    throw new Error(
      "Email is not configured. Set EMAIL_FROM, SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS.",
    );
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user, pass },
    });
  }

  return transporter;
};

export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}: SendEmailProps) => {
  if (!to.trim()) throw new Error("Email recipient is required.");
  if (!subject.trim()) throw new Error("Email subject is required.");
  if (!text.trim() && !html?.trim()) throw new Error("Email body is required.");

  const info = await getTransporter().sendMail({
    from: fromAddress,
    to: to.trim(),
    subject: subject.trim(),
    text,
    html,
  });

  return { messageId: info.messageId };
};
