import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/clientPromise";
import { auth } from "@/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { name, description, color, status, startDate, endDate } = await request.json();

    if (!name) {
      return NextResponse.json(
        { message: "Project name is required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const newProject = {
      name,
      description: description || "",
      color: color || "#3B82F6",
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      userId: session.user.email,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: status || "active",
    };

    const result = await db.collection("projects").insertOne(newProject);

    return NextResponse.json(
      {
        message: "Project created successfully",
        projectId: result.insertedId,
        project: { _id: result.insertedId, ...newProject },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { message: "Failed to create project" },
      { status: 500 }
    );
  }
}
