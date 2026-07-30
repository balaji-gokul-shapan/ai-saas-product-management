
import { auth } from "@/auth";
import clientPromise from "@/lib/clientPromise";
import { log } from "console";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";

// GET TASKS
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status");

    const skip = (page - 1) * limit;

    const client = await clientPromise;
    const db = client.db();

    const filter: any = {};

    // Search filter
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Status filter
    if (status && status !== "all") {
      filter.status = status;
    }

    const total = await db
      .collection("tasks")
      .countDocuments(filter);

    const tasks = await db
      .collection("tasks")
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    return NextResponse.json(
      {
        data: tasks,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching tasks:", error);

    return NextResponse.json(
      { message: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

// CREATE TASK
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      title,
      description,
      status,
      priority,
      projectId,
      assignedTo,
      startDate,
      endDate,
    } = body;

    // Validation
    if (!title || !projectId) {
      return NextResponse.json(
        { message: "Title and Project are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const newTask = {
      title,
      description: description || "",
      status: status || "todo",
      priority: priority || "medium",
      projectId,
      userId: session.user.email,
      assignedTo: assignedTo || null,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db
      .collection("tasks")
      .insertOne(newTask);

    return NextResponse.json(
      {
        message: "Task created successfully",
        taskId: result.insertedId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating task:", error);

    return NextResponse.json(
      { message: "Failed to create task" },
      { status: 500 }
    );
  }
}

// DELETE MULTIPLE TASKS
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    
    const ids: string[] = body.ids;
    console.log({ids});

    // Validate input
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { message: "No task IDs provided" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    // Convert string ids to Mongo ObjectIds
    const objectIds = ids.map((id) => new ObjectId(id));

    const result = await db.collection("tasks").deleteMany({
      _id: { $in: objectIds },
    });

    return NextResponse.json(
      {
        message: `${result.deletedCount} task(s) deleted successfully`,
        deletedCount: result.deletedCount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting tasks:", error);

    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}