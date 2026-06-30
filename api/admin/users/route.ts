import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/clientPromise";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/permissions";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || !isAdmin((session.user as any).role)) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();

    const users = await db.collection("users")
      .find({}, { projection: { password: 0 } }) // Security: Never return passwords
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ message: "Failed to fetch users" }, { status: 500 });
  }
}
