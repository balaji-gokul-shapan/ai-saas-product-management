import { auth } from "@/auth";
import clientPromise from "@/lib/clientPromise";
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { recipientEmail } = await request.json();
    if (!recipientEmail) {
      return NextResponse.json({ message: "Recipient email is required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const currentUserEmail = session.user.email;

    // Check if conversation already exists between these two users
    let conversation = await db.collection("conversations").findOne({
      participants: { $all: [currentUserEmail, recipientEmail] },
    });

    if (!conversation) {
      // Create new conversation
      const result = await db.collection("conversations").insertOne({
        participants: [currentUserEmail, recipientEmail],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      conversation = { _id: result.insertedId } as any;
    }

    return NextResponse.json({ conversationId: conversation?._id });
  } catch (error) {
    console.error("Error creating/fetching conversation:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
