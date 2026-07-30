import { auth } from "@/auth";
import clientPromise from "@/lib/clientPromise";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const updateData = await request.json();
    
    const client = await clientPromise;
    const db = client.db();

    // Remove _id and userId from updateData to prevent modification
    const { _id, userId, ...cleanUpdateData } = updateData;

    if (cleanUpdateData.startDate) {
      cleanUpdateData.startDate = new Date(cleanUpdateData.startDate);
    }

    if (cleanUpdateData.endDate) {
      cleanUpdateData.endDate = new Date(cleanUpdateData.endDate);
    }

    cleanUpdateData.updatedAt = new Date();

    const result = await db.collection("tasks").updateOne(
      { _id: new ObjectId(id) },
      { $set: cleanUpdateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Task updated successfully" });
  } catch (error) {
    console.error("Error updating task:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection("tasks").deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Error deleting task:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}


