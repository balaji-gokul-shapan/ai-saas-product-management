import crypto from "crypto";
import clientPromise from "@/lib/clientPromise";
import { NextRequest, NextResponse } from "next/server";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function sendPasswordResetEmail(email: string, resetUrl: string) {
  if (!process.env.RESEND_API_KEY) {
    console.log("Password reset link:", resetUrl);
    return { sent: false, reason: "missing-email-provider" as const };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "TaskFlow <onboarding@resend.dev>",
      to: email,
      subject: "Reset your TaskFlow password",
      html: `
        <p>You requested a password reset for your TaskFlow account.</p>
        <p><a href="${resetUrl}">Reset your password</a></p>
        <p>This link expires in 1 hour. If you did not request it, you can ignore this email.</p>
      `,
    }),
  });

  const responseBody = await response.text();

  if (!response.ok) {
    return {
      sent: false,
      reason: "email-provider-error" as const,
      error: responseBody,
    };
  }

  console.log("Password reset email sent:", responseBody);
  return { sent: true as const };
}

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const user = await db.collection("users").findOne({ email: normalizedEmail });

    let devResetUrl: string | undefined;

    if (user?.password) {
      const token = crypto.randomBytes(32).toString("hex");
      const resetUrl = `${request.nextUrl.origin}/reset-password?token=${token}`;

      await db.collection("users").updateOne(
        { _id: user._id },
        {
          $set: {
            resetPasswordToken: hashToken(token),
            resetPasswordExpires: new Date(Date.now() + RESET_TOKEN_TTL_MS),
            updatedAt: new Date(),
          },
        }
      );

      const emailResult = await sendPasswordResetEmail(normalizedEmail, resetUrl);

      if (process.env.NODE_ENV !== "production") {
        devResetUrl = resetUrl;
      }

      if (emailResult?.sent === false) {
        console.error("Password reset email was not sent:", emailResult);

        if (process.env.NODE_ENV === "production") {
          throw new Error("Failed to send password reset email");
        }
      }
    }

    return NextResponse.json({
      message: "If an account exists for that email, a password reset link has been sent.",
      devResetUrl,
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json(
        {
          message: "Unable to process password reset",
          error: error instanceof Error ? error.message : String(error),
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Unable to process password reset" }, { status: 500 });
  }
}