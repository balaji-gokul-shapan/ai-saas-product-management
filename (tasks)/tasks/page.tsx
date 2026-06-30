import { auth } from "@/auth";
import { hasRequiredRole } from "@/lib/permissions";
import { redirect } from "next/navigation";
import TaskClient from "./TasksClient";

export default async function TasksPage() {
    const session = await auth();

    if (
        !session?.user ||
        !hasRequiredRole((session.user as any).role, "user")
    ) {
        redirect("/login");
    }
    return (
        <TaskClient/>
    );
}