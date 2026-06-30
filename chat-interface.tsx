"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ChatBox from "./chat-box";
import { User, MessageSquare } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

interface UserInfo {
  _id: string;
  name: string;
  email: string;
}

interface LatestUnreadMessage {
  conversationId: string;
  senderId: string;
  senderName: string;
  text: string;
}

export default function ChatInterface({ users }: { users: UserInfo[] }) {
  const [selectedUser, setSelectedUser] = useState<UserInfo | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [openChatKey, setOpenChatKey] = useState(0);
  const router = useRouter();
  const searchParams = useSearchParams();

  const openConversation = (user: UserInfo, nextConversationId: string) => {
    setSelectedUser(user);
    setConversationId(nextConversationId);
    setOpenChatKey((current) => current + 1);
  };

  useEffect(() => {
    const urlConversationId = searchParams.get("conversationId");
    const senderId = searchParams.get("senderId");
    const senderName = searchParams.get("senderName");

    if (!urlConversationId || !senderId) return;

    const sender = users.find((user) => user.email === senderId) || {
      _id: senderId,
      name: senderName || senderId,
      email: senderId,
    };

    openConversation(sender, urlConversationId);
    router.replace("/dashboard", { scroll: false });
  }, [router, searchParams, users]);

  useEffect(() => {
    let isMounted = true;

    const checkUnreadMessages = async () => {
      try {
        if ("Notification" in window && Notification.permission === "default") {
          await Notification.requestPermission();
        }

        const response = await axios.get("/api/chat/unread");
        const latestMessage = response.data.latestMessage as LatestUnreadMessage | null;

        if (!isMounted || !latestMessage) return;

        const sender = users.find((user) => user.email === latestMessage.senderId) || {
          _id: latestMessage.senderId,
          name: latestMessage.senderName,
          email: latestMessage.senderId,
        };

        const openLatestMessage = () => openConversation(sender, latestMessage.conversationId.toString());

        toast.info(`New message from ${sender.name}`, {
          description: latestMessage.text,
          action: {
            label: "Open",
            onClick: openLatestMessage,
          },
        });

        if ("Notification" in window && Notification.permission === "granted") {
          const notification = new Notification(`New message from ${sender.name}`, {
            body: latestMessage.text,
            icon: "/favicon.ico",
          });

          notification.onclick = () => {
            window.focus();
            openLatestMessage();
            notification.close();
          };
        }
      } catch (error) {
        console.error("Failed to check unread messages:", error);
      }
    };

    checkUnreadMessages();

    return () => {
      isMounted = false;
    };
  }, [users]);

  const handleUserClick = async (user: UserInfo) => {
    setIsLoading(true);
    try {
      const response = await axios.post("/api/chat/conversations", {
        recipientEmail: user.email,
      });
      openConversation(user, response.data.conversationId);
    } catch (error) {
      console.error("Failed to start conversation:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold flex items-center gap-2">
        <MessageSquare className="size-6 text-primary" />
        Direct Messages
      </h2>
      <div className="grid gap-3">
        {users.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No other users found.</p>
        ) : (
          users.map((user) => (
            <button
              key={user._id}
              onClick={() => handleUserClick(user)}
              disabled={isLoading}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition hover:border-primary hover:bg-accent/40 active:scale-95 disabled:opacity-60"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <User className="size-5" />
              </div>
              <div className="text-left">
                <p className="font-bold text-sm">{user.name}</p>
                <p className="text-[10px] text-muted-foreground">{user.email}</p>
              </div>
            </button>
          ))
        )}
      </div>

      {selectedUser && conversationId && (
        <ChatBox
          key={`${conversationId}-${openChatKey}`}
          conversationId={conversationId}
          recipientName={selectedUser.name}
          initialOpen
        />
      )}
    </div>
  );
}