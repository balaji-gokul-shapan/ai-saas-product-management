"use client";

import { MobileSidebarProvider } from "@/context/mobile-sidebar-context";
import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";

export default function DashboardLayoutClient({
  children,
  user,
}: {
  children: React.ReactNode;
  user?: any;
}) {
  return (
    <MobileSidebarProvider>
      <div className="flex min-h-screen bg-background text-foreground">
        <Sidebar />

        <div className="flex flex-1 flex-col">
          <Navbar user={user} />

          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </MobileSidebarProvider>
  );
}
