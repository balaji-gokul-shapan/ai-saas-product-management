"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  CalendarDays,
  Settings,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  MessageSquare,
} from "lucide-react";
import clsx from "clsx";
import axios from "axios";
import ChatInterface from "./chat-interface";
import { useSession } from "next-auth/react";
import { isSuperAdmin } from "@/lib/permissions";
import {
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  Tooltip,
} from "./ui/tooltip";
import { useMobileSidebar } from "@/context/mobile-sidebar-context";

const links = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: FolderKanban, requiredRole: "super-admin" },
  { label: "Tasks", href: "/tasks", icon: CheckSquare },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "AI Assistant", href: "/ai", icon: Sparkles },
  { label: "Messages", href: "/messages", icon: MessageSquare },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role;

  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { isOpen, close } = useMobileSidebar();
  const [openMessages, setOpenMessages] = useState(false);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    if (openMessages) {
      axios.get("/api/users")
        .then((res) => setUsers(res.data))
        .catch((err) => console.error("Failed to fetch users", err));
    }
  }, [openMessages]);

  console.log("DEBUG: Current User Role is:", userRole);

  // Filter links based on role
  const visibleLinks = links.filter(link => {
    if (link.requiredRole === "super-admin") {
      return isSuperAdmin(userRole);
    }
    return true;
  });

  useEffect(() => {
    const checkScreen = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) {
        setCollapsed(false);
      }
    };

    checkScreen();
    window.addEventListener("resize", checkScreen);

    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={close}
        />
      )}

      <aside
        className={clsx(
          "min-h-screen border-r border-border bg-sidebar transition-all duration-300",
          "fixed inset-y-0 left-0 z-40 lg:sticky top-0 h-screen lg:flex lg:flex-col",
          isMobile && !isOpen ? "-translate-x-full" : "translate-x-0",
          collapsed ? "w-[90px]" : "w-[280px]"
        )}
      >
        {/* Header */}
        <div
          className={clsx(
            "flex h-20 items-center border-b border-border px-5",
            collapsed ? "justify-center gap-1.5" : "justify-between"
          )}
        >
          <Link href="/dashboard" className="flex items-center gap-2" onClick={close}>
            <div className="flex size-10 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground">
              T
            </div>

            {!collapsed && (
              <h1 className="text-2xl font-bold tracking-tight whitespace-nowrap">
                Task<span className="text-gradient h-auto">Flow</span>
              </h1>
            )}
          </Link>

          {/* Close button for mobile */}
          {isMobile && (
            <button
              onClick={close}
              className="flex size-10 items-center justify-center rounded-xl lg:hidden transition hover:bg-accent"
            >
              <X className="size-5" />
            </button>
          )}

          {/* Collapse toggle for desktop */}
          {!isMobile && (
            <button
              onClick={() => setCollapsed((prev) => !prev)}
              className="flex size-10 items-center justify-center rounded-xl transition hover:bg-accent aspect-square"
            >
              {collapsed ? (
                <PanelLeftOpen className="size-5" />
              ) : (
                <PanelLeftClose className="size-5" />
              )}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex flex-1 flex-col gap-2 p-4">
          {visibleLinks.map((item) => {
            const Icon = item.icon;

            if (item.label === "Messages") {
              return (
                <TooltipProvider key={item.label}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => setOpenMessages((prev) => !prev)}
                        className={clsx(
                          "group flex w-full items-center rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition-all hover:bg-accent hover:text-foreground",
                          collapsed ? "justify-center" : "gap-3"
                        )}
                      >
                        <Icon className="size-5 shrink-0" />
                        {!collapsed && <span>{item.label}</span>}
                      </button>
                    </TooltipTrigger>
                    {collapsed && (
                      <TooltipContent side="right">
                        <p>{item.label}</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
              );
            }

            return (
              <TooltipProvider key={item.label}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      onClick={close}
                      className={clsx(
                        "group flex items-center rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition-all hover:bg-accent hover:text-foreground",
                        collapsed ? "justify-center" : "gap-3"
                      )}
                    >
                      <Icon className="size-5 shrink-0" />

                      {!collapsed && <span>{item.label}</span>}
                    </Link>
                  </TooltipTrigger>

                  {collapsed && (
                    <TooltipContent side="right">
                      <p>{item.label}</p>
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
            );
          })}
        </nav>
      </aside>

      {/* Floating Messages Drawer */}
      {openMessages && (
        <div className="fixed bottom-6 right-6 z-40 flex h-[500px] w-[350px] flex-col rounded-2xl border border-border bg-card shadow-2xl animate-in slide-in-from-bottom-5">
          <div className="flex items-center justify-between border-b border-border p-4">
            <h2 className="font-semibold flex items-center gap-2">
              <MessageSquare className="size-5 text-primary" />
              Messages
            </h2>
            <button onClick={() => setOpenMessages(false)} className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            <ChatInterface users={users} />
          </div>
        </div>
      )}
    </>
  );
}