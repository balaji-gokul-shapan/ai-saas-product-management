import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/clientPromise";
import { auth } from "@/auth";
import { ObjectId } from "mongodb";
import { isAdmin, isSuperAdmin } from "@/lib/permissions";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json({ message: "Project ID is required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const query: any = { _id: new ObjectId(id) };
    // If not admin, only allow deleting own projects
    if (!isAdmin((session.user as any).role)) {
      query.userId = session.user.email;
    }

    const result = await db.collection("projects").deleteOne(query);

    if (result.deletedCount === 0) {
      return NextResponse.json({ message: "Project not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error("Error deleting project:", error);
    return NextResponse.json({ message: "Failed to delete project" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if(!isSuperAdmin((session.user as any).role)){
      return NextResponse.json({ message: "Only Super Admin can update projects" }, { status: 401 });
    }
    
    const { id } = await params;
    const { name, description, color, status, startDate, endDate } = await request.json();

    if (!id) {
      return NextResponse.json({ message: "Project ID is required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const updateData: any = {
      updatedAt: new Date(),
    };

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (color !== undefined) updateData.color = color;
    if (status !== undefined) updateData.status = status;
    if (startDate !== undefined) updateData.startDate = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) updateData.endDate = endDate ? new Date(endDate) : null;

    const query: any = { _id: new ObjectId(id) };
    // If not admin, only allow updating own projects
    if (!isAdmin((session.user as any).role)) {
      query.userId = session.user.email;
    }

    const result = await db.collection("projects").updateOne(
      query,
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: "Project not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json({ message: "Project updated successfully" });
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json({ message: "Failed to update project" }, { status: 500 });
  }
}
