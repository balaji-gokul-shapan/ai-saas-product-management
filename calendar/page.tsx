import { auth } from "@/auth";
import clientPromise from "@/lib/clientPromise";
import CalendarClient from "./calendar-client";

function toIso(value?: Date | string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export default async function CalendarPage() {
  const session = await auth();
  const email = session?.user?.email;
  const name = session?.user?.name;

  let items: any[] = [];
  let tasks: any[] = [];

  if (email) {
    const client = await clientPromise;
    const db = client.db();

    const projects = await db
      .collection("projects")
      .find({})
      .project({ name: 1, color: 1, status: 1, startDate: 1, endDate: 1 })
      .toArray();

    const projectById = new Map(projects.map((project) => [project._id.toString(), project]));

    const rawTasks = await db
      .collection("tasks")
      .find({
        $or: [{ userId: email }, { assignedTo: name }],
      })
      .sort({ createdAt: -1 })
      .toArray();

    tasks = rawTasks.map((task) => {
      const project = projectById.get(String(task.projectId));

      return {
        id: task._id.toString(),
        title: task.title,
        description: task.description || "",
        projectName: project?.name || "Unknown project",
        color: project?.color || "#3B82F6",
        status: task.status || "todo",
        priority: task.priority,
        assignedTo: task.assignedTo,
        startDate: toIso(task.startDate),
        endDate: toIso(task.endDate),
      };
    });

    const scheduledProjects = projects
      .filter((project) => project.startDate || project.endDate)
      .map((project) => ({
        id: project._id.toString(),
        type: "project" as const,
        title: project.name,
        projectName: project.name,
        color: project.color || "#3B82F6",
        status: project.status || "active",
        startDate: toIso(project.startDate),
        endDate: toIso(project.endDate),
        sortDate: toIso(project.startDate || project.endDate),
      }));

    const scheduledTasks = tasks
      .filter((task) => task.startDate || task.endDate)
      .map((task) => ({
        id: task.id,
        type: "task" as const,
        title: task.title,
        description: task.description,
        projectName: task.projectName,
        color: task.color,
        status: task.status,
        priority: task.priority,
        assignedTo: task.assignedTo,
        startDate: task.startDate,
        endDate: task.endDate,
        sortDate: task.startDate || task.endDate,
      }));

    items = [...scheduledProjects, ...scheduledTasks]
      .filter((item) => item.sortDate)
      .sort((a, b) => new Date(a.sortDate).getTime() - new Date(b.sortDate).getTime());
  }

  return <CalendarClient items={items} tasks={tasks} />;
}