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
      return NextResponse.json({ totalCount: 0, messageCount: 0, otherCount: 0, notifications: [] });
    }

    const unreadMessages = await db
      .collection("messages")
      .find({
        conversationId: { $in: conversationIds },
        senderId: { $ne: email },
        isRead: false,
      })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    const senders = await db
      .collection("users")
      .find({ email: { $in: unreadMessages.map((message) => message.senderId) } })
      .project({ name: 1, email: 1 })
      .toArray();

    const senderByEmail = new Map(senders.map((sender) => [sender.email, sender]));
    const conversationsById = new Map(conversations.map((conversation) => [conversation._id.toString(), conversation]));

    const notifications = unreadMessages.map((message) => {
      const sender = senderByEmail.get(message.senderId);
      const conversation = conversationsById.get(message.conversationId.toString());

      return {
        id: message._id.toString(),
        type: "message",
        title: `New message from ${sender?.name || message.senderId}`,
        body: message.text,
        createdAt: message.createdAt,
        count: 1,
        data: {
          conversationId: message.conversationId.toString(),
          senderId: message.senderId,
          senderName: sender?.name || message.senderId,
          participants: conversation?.participants || [],
        },
      };
    });

    return NextResponse.json({
      totalCount: unreadMessages.length,
      messageCount: unreadMessages.length,
      otherCount: 0,
      notifications,
    });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}