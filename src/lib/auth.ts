import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";
import { sendEmail } from "./email";
import { jwt } from "better-auth/plugins"


const mongoURI = process.env.MONGO_URI;

if (!mongoURI) {
  throw new Error("Unable to connect database");
}

const client = new MongoClient(mongoURI);
const db = client.db("notes-manager");

const githubClientId = process.env.GITHUB_CLIENT_ID;
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  //...other options
  emailAndPassword: {
    enabled: true,

    // Reset link expires after 15 minutes
    resetPasswordTokenExpiresIn: 15 * 60,

    // Revoke all active sessions after password reset
    revokeSessionsOnPasswordReset: true,

    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Reset your password",
        text: `We received a request to reset your password. Follow this link to choose a new one: ${url}\n\nIf you didn't request this, you can safely ignore this email.`,
        html: `<p>We received a request to reset your password.</p><p><a href="${url}">Choose a new password</a></p><p>If you didn't request this, you can safely ignore this email.</p>`,
      });
    },
    onPasswordReset: async ({ user }) => {
      console.log(`Password for user ${user.email} has been reset.`);
    },
  },
  socialProviders: {
    ...(githubClientId && githubClientSecret
      ? {
        github: {
          clientId: githubClientId,
          clientSecret: githubClientSecret,
          overrideUserInfoOnSignIn: true,
        },
      }
      : {}),

    ...(googleClientId && googleClientSecret
      ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
          overrideUserInfoOnSignIn: true,
          mapProfileToUser: (profile) => ({
            image: profile.picture, // Google-এর picture claim → user.image
          }),
        },
      }
      : {}),
  },

  plugins: [nextCookies(), jwt()],

  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    },
  },

});
