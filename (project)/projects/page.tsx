import { auth } from "@/auth";
import { isSuperAdmin } from "@/lib/permissions";
import { redirect } from "next/navigation";
import ProjectsClient from "./ProjectsClient";

export default async function ProjectsPage() {
  const session = await auth();

  // Security Check: Only Super Admins can access this page
  if (!session?.user || !isSuperAdmin((session.user as any).role)) {
    redirect("/dashboard");
  }

  return <ProjectsClient />;
}
