import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/clientPromise";
import { auth } from "@/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ 
        message: "You must be logged in to promote your account." 
      }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection("users").updateOne(
      { email: session.user.email.toLowerCase() },
      { $set: { role: "super-admin", updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: "User not found in database." }, { status: 404 });
    }

    return NextResponse.json({ 
      message: `Success! Account ${session.user.email} has been promoted to super-admin. Please log out and log back in to see the changes.`,
      refreshRequired: true 
    });
  } catch (error) {
    console.error("Setup error:", error);
    return NextResponse.json({ message: "Failed to promote account." }, { status: 500 });
  }
}
