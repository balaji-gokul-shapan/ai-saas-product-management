"use client";

import React, { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { Send, X, MessageSquare, User } from "lucide-react";
import { useSession } from "next-auth/react";
import clsx from "clsx";
import axios from "axios";
import { toast } from "sonner";

interface Message {
  _id: string;
  conversationId?: string;
  senderId: string;
  text: string;
  createdAt: string;
}

function mergeMessages(currentMessages: Message[], nextMessages: Message[]) {
  const byId = new Map(currentMessages.map((message) => [message._id, message]));

  nextMessages.forEach((message) => {
    byId.set(message._id, message);
  });

  return Array.from(byId.values()).sort(
    (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
  );
}


export default function ChatBox({
  conversationId,
  recipientName,
  initialOpen = false,
}: {
  conversationId: string;
  recipientName: string;
  initialOpen?: boolean;
}) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [isSending, setIsSending] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(isOpen);

  useEffect(() => {
    isOpenRef.current = isOpen;

    if (isOpen) {
      axios
        .patch("/api/chat/messages", { conversationId })
        .then(() => window.dispatchEvent(new Event("notifications:refresh")))
        .catch((error) => {
          console.error("Failed to mark messages as read:", error);
        });
    }
  }, [conversationId, isOpen]);

  useEffect(() => {
    if (!session?.user?.email || !conversationId) return;

    let isMounted = true;

    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    // Fetch message history
    const fetchMessages = async () => {
      try {
        const response = await axios.get(`/api/chat/messages?conversationId=${conversationId}`);
        if (!isMounted) return;

        setMessages((prev) => mergeMessages(prev, response.data));
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      }
    };

    fetchMessages();

    // Connect to socket server
    socketRef.current = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000", {
      transports: ["websocket", "polling"],
    });

    socketRef.current.on("connect", () => {
      socketRef.current?.emit("join_conversation", conversationId);
    });

    socketRef.current.emit("join_conversation", conversationId);

    socketRef.current.on("connect_error", (error) => {
      console.error("Socket connection failed:", error.message);
    });

    // Listen for new messages
    socketRef.current.on("receive_message", (message: Message) => {
      setMessages((prev) => mergeMessages(prev, [message]));

      // Show notification if box is closed and it's not my message
      if (message.senderId !== session?.user?.email && !isOpenRef.current) {
        // 1. Toast notification
        toast.info(`New message from ${recipientName}`, {
          description: message.text,
          action: {
            label: "Reply",
            onClick: () => setIsOpen(true),
          },
        });


        // 2. Browser notification
        if ("Notification" in window && Notification.permission === "granted") {
          const notification = new Notification(`New message from ${recipientName}`, {
            body: message.text,
            icon: "/favicon.ico",
          });

          notification.onclick = () => {
            window.focus();
            setIsOpen(true);
            notification.close();
          };
        }
      }
    });

    socketRef.current.on("message_error", (error) => {
      toast.error(error?.message || "Message was not sent");
    });

    const intervalId = window.setInterval(() => {
      if (isOpenRef.current) {
        fetchMessages();
      }
    }, 1500);

    const handleFocus = () => fetchMessages();
    window.addEventListener("focus", handleFocus);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      socketRef.current?.disconnect();
    };
  }, [conversationId, session?.user?.email, recipientName]);



  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    const text = inputValue.trim();
    if (!text || !session?.user?.email || isSending) return;

    setIsSending(true);

    try {
      const response = await axios.post("/api/chat/messages", {
        conversationId,
        text,
      });
      const message = response.data as Message;

      setMessages((prev) => mergeMessages(prev, [message]));
      setInputValue("");

      socketRef.current?.emit("send_message", message);
    } catch (error) {
      console.error("Failed to send message:", error);
      toast.error("Message not sent", {
        description: "Please try again.",
      });
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        aria-label="Open messages"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl transition hover:scale-110 active:scale-95"
      >
        <MessageSquare className="size-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 flex h-[500px] w-[350px] flex-col rounded-2xl border border-border bg-card shadow-2xl animate-in slide-in-from-bottom-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
            <User className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold">{recipientName}</p>
            <p className="text-[10px] text-green-500">Online</p>
          </div>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground">
          <X className="size-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => {
          const isMe = msg.senderId === session?.user?.email;
          return (
            <div key={msg._id || index} className={clsx("flex flex-col", isMe ? "items-end" : "items-start")}>
              <div
                className={clsx(
                  "max-w-[80%] rounded-2xl px-4 py-2 text-sm",
                  isMe ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-muted text-foreground rounded-tl-none"
                )}
              >
                {msg.text}
              </div>
              <span className="mt-1 text-[10px] text-muted-foreground">
                {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="border-t border-border p-4 flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-muted rounded-xl px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-primary"
        />
        <button
          type="submit"
          disabled={isSending || !inputValue.trim()}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:opacity-90 active:scale-95 disabled:opacity-50"
        >
          <Send className="size-4" />
        </button>
      </form>
    </div>
  );
}
