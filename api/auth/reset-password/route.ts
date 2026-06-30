import crypto from "crypto";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/clientPromise";
import { NextRequest, NextResponse } from "next/server";

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json();
    const rawToken = String(token || "");
    const newPassword = String(password || "");

    if (!rawToken || !newPassword) {
      return NextResponse.json({ message: "Token and password are required" }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ message: "Password must be at least 6 characters" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const hashedToken = hashToken(rawToken);

    const user = await db.collection("users").findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json({ message: "Reset link is invalid or expired" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.collection("users").updateOne(
      { _id: user._id },
      {
        $set: {
          password: hashedPassword,
          updatedAt: new Date(),
        },
        $unset: {
          resetPasswordToken: "",
          resetPasswordExpires: "",
        },
      }
    );

    return NextResponse.json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ message: "Unable to reset password" }, { status: 500 });
  }
}