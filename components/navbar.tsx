"use client";

import { Bell, Search, Menu, ShieldCheck, LogOut, MessageSquare } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { useMobileSidebar } from "@/context/mobile-sidebar-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdownMenu";
import { isAdmin } from "@/lib/permissions";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface AppNotification {
  id: string;
  type: "message" | "other";
  title: string;
  body: string;
  createdAt: string;
  data?: {
    conversationId?: string;
    senderId?: string;
    senderName?: string;
  };
}

interface NotificationResponse {
  totalCount: number;
  messageCount: number;
  otherCount: number;
  notifications: AppNotification[];
}

export default function Navbar({ user }: { user?: any }) {
  const { toggleOpen } = useMobileSidebar();
  const router = useRouter();
  const [notificationData, setNotificationData] = useState<NotificationResponse>({
    totalCount: 0,
    messageCount: 0,
    otherCount: 0,
    notifications: [],
  });

  const fetchNotifications = async () => {
    try {
      const response = await fetch("/api/notifications", { cache: "no-store" });
      if (!response.ok) return;
      setNotificationData(await response.json());
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    window.addEventListener("notifications:refresh", fetchNotifications);

    return () => window.removeEventListener("notifications:refresh", fetchNotifications);
  }, []);

  const handleNotificationClick = (notification: AppNotification) => {
    if (notification.type === "message" && notification.data?.conversationId) {
      const params = new URLSearchParams({
        conversationId: notification.data.conversationId,
        senderId: notification.data.senderId || "",
        senderName: notification.data.senderName || "Message",
      });

      router.push(`/dashboard?${params.toString()}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 flex h-20 items-center justify-between border-b border-border bg-background/70 px-6 backdrop-blur-xl">
      <button
        onClick={toggleOpen}
        className="lg:hidden flex size-10 items-center justify-center rounded-lg transition hover:bg-accent"
      >
        <Menu className="size-6" />
      </button>

      <div className="hidden md:flex w-full max-w-md items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 ml-4">
        <Search className="size-5 text-muted-foreground" />
        <input
          placeholder="Search projects, tasks..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <ThemeToggle />

        <DropdownMenu onOpenChange={(open) => open && fetchNotifications()}>
          <DropdownMenuTrigger asChild>
            <button className="relative rounded-2xl border border-border bg-card p-3 transition hover:bg-accent" aria-label="Open notifications">
              <Bell className="size-5" />
              {notificationData.totalCount > 0 && (
                <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                  {notificationData.totalCount > 99 ? "99+" : notificationData.totalCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-80 p-0">
            <div className="border-b border-border p-4">
              <div className="flex items-center justify-between">
                <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
                <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                  {notificationData.totalCount} total
                </span>
              </div>
              <div className="mt-3 flex gap-2 text-xs text-muted-foreground">
                <span>{notificationData.messageCount} messages</span>
                <span>-</span>
                <span>{notificationData.otherCount} other</span>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto p-2">
              {notificationData.notifications.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground">No new notifications.</div>
              ) : (
                notificationData.notifications.map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className="items-start gap-3 p-3"
                  >
                    <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <MessageSquare className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-tight">{notification.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{notification.body}</p>
                      <p className="mt-2 text-[10px] text-muted-foreground">
                        {new Date(notification.createdAt).toLocaleString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </DropdownMenuItem>
                ))
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center justify-center md:justify-normal gap-3 md:gap-4 rounded-2xl border border-border bg-card p-0.5 lg:p-2.5 w-12 h-12 lg:w-auto lg:h-auto cursor-pointer">
              {user?.image ? (
                <img src={user.image} alt="User Avatar" className="size-5 lg:size-10 rounded-full object-cover aspect-square" />
              ) : (
                <div className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground aspect-square">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
              )}

              <div className="hidden text-left lg:block">
                <p className="text-sm font-semibold">{user?.name || "User"}</p>
                <p className="text-xs text-muted-foreground truncate text-ellipsis overflow-hidden whitespace-normal max-w-[80px]">
                  {user?.email || "Member"}
                </p>
              </div>
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem className="block text-left lg:hidden">
            <div >
                <p className="text-sm font-semibold">{user?.name || "User"}</p>
                <p className="text-xs text-muted-foreground truncate text-ellipsis overflow-hidden whitespace-normal max-w-[180px]">
                  {user?.email || "Member"}
                </p>
              </div>
            <DropdownMenuSeparator />
            </DropdownMenuItem>
            {isAdmin(user?.role) && (
              <>
                <Link href="/admin/users">
                  <DropdownMenuItem className="gap-2 text-primary font-semibold cursor-pointer">
                    <ShieldCheck className="size-4" />
                    Admin Panel
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem>Edit Profile</DropdownMenuItem>
            <Link href="/settings">
              <DropdownMenuItem className="cursor-pointer">Account Settings</DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-red-500 gap-2"
            >
              <LogOut className="size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}