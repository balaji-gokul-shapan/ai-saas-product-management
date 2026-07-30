import { Server, Socket } from "socket.io";
import Message from "../models/Message";
import Conversation from "../models/Conversation";

export const setupSocket = (io: Server) => {
  io.on("connection", (socket: Socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("join_conversation", (conversationId: string) => {
      socket.join(conversationId);
      console.log(`User joined room: ${conversationId}`);
    });

    socket.on("send_message", async (data: {
      _id?: string;
      conversationId: string;
      senderId: string;
      text: string;
      createdAt?: string;
      updatedAt?: string;
    }) => {
      try {
        const { conversationId, senderId, text } = data;

        if (!conversationId || !senderId || !text?.trim()) {
          socket.emit("message_error", { message: "Invalid message data" });
          return;
        }

        if (data._id) {
          socket.to(conversationId).emit("receive_message", data);
          return;
        }

        const newMessage = await Message.create({
          conversationId,
          senderId,
          text: text.trim(),
        });

        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: newMessage._id,
        });

        io.to(conversationId).emit("receive_message", newMessage);
      } catch (error) {
        console.error("Socket error:", error);
        socket.emit("message_error", { message: "Message was not sent" });
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected");
    });
  });
};