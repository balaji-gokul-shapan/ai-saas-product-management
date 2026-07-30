import { auth } from "@/auth";
import clientPromise from "@/lib/clientPromise";
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";

function serializeMessage(message: any) {
  return {
    ...message,
    _id: message._id?.toString?.() || message._id,
    conversationId: message.conversationId?.toString?.() || message.conversationId,
    createdAt: message.createdAt instanceof Date ? message.createdAt.toISOString() : message.createdAt,
    updatedAt: message.updatedAt instanceof Date ? message.updatedAt.toISOString() : message.updatedAt,
  };
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get("conversationId");

    if (!conversationId) {
      return NextResponse.json({ message: "Conversation ID is required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const messages = await db
      .collection("messages")
      .find({ conversationId: new ObjectId(conversationId) })
      .sort({ createdAt: 1 }) // Oldest first
      .toArray();

    return NextResponse.json(messages.map(serializeMessage));
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { conversationId, text } = await request.json();
    const cleanText = String(text || "").trim();

    if (!conversationId || !cleanText) {
      return NextResponse.json({ message: "Conversation ID and message text are required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const conversationObjectId = new ObjectId(conversationId);

    const conversation = await db.collection("conversations").findOne({
      _id: conversationObjectId,
      participants: session.user.email,
    });

    if (!conversation) {
      return NextResponse.json({ message: "Conversation not found" }, { status: 404 });
    }

    const newMessage = {
      conversationId: conversationObjectId,
      senderId: session.user.email,
      text: cleanText,
      isRead: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("messages").insertOne(newMessage);
    const message = serializeMessage({ _id: result.insertedId, ...newMessage });

    await db.collection("conversations").updateOne(
      { _id: conversationObjectId },
      {
        $set: {
          lastMessage: result.insertedId,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { conversationId } = await request.json();

    if (!conversationId) {
      return NextResponse.json({ message: "Conversation ID is required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const conversationObjectId = new ObjectId(conversationId);

    const conversation = await db.collection("conversations").findOne({
      _id: conversationObjectId,
      participants: session.user.email,
    });

    if (!conversation) {
      return NextResponse.json({ message: "Conversation not found" }, { status: 404 });
    }

    await db.collection("messages").updateMany(
      {
        conversationId: conversationObjectId,
        senderId: { $ne: session.user.email },
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({ message: "Messages marked as read" });
  } catch (error) {
    console.error("Error marking messages as read:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}