import { auth } from "@/auth";
import clientPromise from "@/lib/clientPromise";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Fetch all users except the current one
    const users = await db
      .collection("users")
      .find({ email: { $ne: session.user.email } })
      .project({ password: 0 }) // Don't send passwords!
      .toArray();

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
