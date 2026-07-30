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
    const email = session.user.email;

    const conversations = await db
      .collection("conversations")
      .find({ participants: email })
      .project({ _id: 1, participants: 1 })
      .toArray();

    const conversationIds = conversations.map((conversation) => conversation._id);

    if (conversationIds.length === 0) {
      return NextResponse.json({ unreadCount: 0, latestMessage: null });
    }

    const unreadCount = await db.collection("messages").countDocuments({
      conversationId: { $in: conversationIds },
      senderId: { $ne: email },
      isRead: false,
    });

    const latestMessage = await db.collection("messages").findOne(
      {
        conversationId: { $in: conversationIds },
        senderId: { $ne: email },
        isRead: false,
      },
      { sort: { createdAt: -1 } }
    );

    if (!latestMessage) {
      return NextResponse.json({ unreadCount, latestMessage: null });
    }

    const conversation = conversations.find(
      (item) => item._id.toString() === latestMessage.conversationId.toString()
    );
    const sender = await db
      .collection("users")
      .findOne({ email: latestMessage.senderId }, { projection: { name: 1, email: 1 } });

    return NextResponse.json({
      unreadCount,
      latestMessage: {
        _id: latestMessage._id,
        conversationId: latestMessage.conversationId,
        senderId: latestMessage.senderId,
        senderName: sender?.name || latestMessage.senderId,
        text: latestMessage.text,
        createdAt: latestMessage.createdAt,
        participants: conversation?.participants || [],
      },
    });
  } catch (error) {
    console.error("Error fetching unread messages:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}