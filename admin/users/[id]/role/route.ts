import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/clientPromise";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/permissions";
import { ObjectId } from "mongodb";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    // Allow Admins and Super Admins to change roles
    if (!session?.user || !isAdmin((session.user as any).role)) {
      return NextResponse.json({ message: "Only Administrators can change roles" }, { status: 401 });
    }

    const { id } = await params;
    const { role } = await request.json();

    if (!["user", "admin", "super-admin"].includes(role)) {
      return NextResponse.json({ message: "Invalid role" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection("users").updateOne(
      { _id: new ObjectId(id) },
      { $set: { role, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Role updated successfully" });
  } catch (error) {
    console.error("Error updating role:", error);
    return NextResponse.json({ message: "Failed to update role" }, { status: 500 });
  }
}
