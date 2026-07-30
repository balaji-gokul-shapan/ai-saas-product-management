import {
  Activity,
  FolderKanban,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { auth } from "@/auth";
import clientPromise from "@/lib/clientPromise";
import ChatInterface from "@/components/chat-interface";
import TaskActivityChart from "@/components/task-activity-chart";
import TaskPriorityChart from "@/components/task-priority-chart";
import { Suspense } from "react";

const stats = [
  {
    title: "Total Projects",
    value: "12",
    icon: FolderKanban,
  },
  {
    title: "Tasks Completed",
    value: "148",
    icon: CheckCircle2,
  },
  {
    title: "Pending Tasks",
    value: "23",
    icon: Clock3,
  },
  {
    title: "Activity Score",
    value: "92%",
    icon: Activity,
  },
];

export default async function DashboardPage() {
  const session = await auth();

  let projectCount = 0;
  let completedTasks = 0;
  let pendingTasks = 0;
  let users: any[] = [];
  let allTasks: any[] = [];

  if (session?.user?.email) {
    const client = await clientPromise;
    const db = client.db();
    
    // Count Projects
    projectCount = await db.collection("projects").countDocuments({
      userId: session.user.email
    });

    // Count Completed Tasks
    completedTasks = await db.collection("tasks").countDocuments({
      userId: session.user.email,
      status: "done"
    });

    // Count Pending Tasks (todo + in-progress + review)
    pendingTasks = await db.collection("tasks").countDocuments({
      userId: session.user.email,
      status: { $in: ["todo", "in-progress", "review"] }
    });

    // Fetch Other Users for Chat
    users = await db.collection("users")
      .find({ email: { $ne: session.user.email } })
      .project({ password: 0 })
      .toArray();
    
    // Convert ObjectId to String for the client component
    users = users.map(user => ({
      ...user,
      _id: user._id.toString()
    }));

    // Fetch tasks for the chart
    allTasks = await db.collection("tasks")
      .find({ userId: session.user.email })
      .project({ status: 1, priority: 1 })
      .toArray();
  }

  const currentStats = stats.map(item => {
    if (item.title === "Total Projects") return { ...item, value: projectCount.toString() };
    if (item.title === "Tasks Completed") return { ...item, value: completedTasks.toString() };
    if (item.title === "Pending Tasks") return { ...item, value: pendingTasks.toString() };
    return item;
  });
  
  return (
    <div className="space-y-8 p-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold tracking-tight">
          Welcome back, {session?.user?.name || "User"} 👋
        </h1>

        <p className="mt-2 text-muted-foreground">
          Here’s an overview of your workspace and team productivity.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {currentStats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="dashboard-card flex items-center justify-between"
            >
              <div>
                <p className="text-sm text-muted-foreground">
                  {item.title}
                </p>

                <h3 className="mt-3 text-4xl font-bold tracking-tight">
                  {item.value}
                </h3>
              </div>

              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="size-7" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Activity */}
        <div className="dashboard-card lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                Team Activity
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Recent updates from your workspace.
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex items-center justify-between rounded-2xl border border-border bg-accent/40 p-4"
              >
                <div>
                  <p className="font-medium">
                    Landing page redesign updated
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    2 minutes ago
                  </p>
                </div>

                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  Updated
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: AI & Chat */}
        <div className="space-y-6">
           {/* AI Card */}
          <div className="glass rounded-3xl p-6">
            <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              AI Assistant
            </span>

            <h2 className="mt-5 text-2xl font-bold tracking-tight">
              Automate with AI
            </h2>

            <p className="mt-4 text-sm text-muted-foreground">
              Generate tasks and optimize project planning.
            </p>

            <button className="mt-6 w-full rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
              Open Assistant
            </button>
          </div>

          {/* Chat Interface */}
          <Suspense fallback={null}>
            <ChatInterface users={users} />
          </Suspense>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Activity Chart */}
        <div className="dashboard-card lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                Task Activity
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Overview of tasks by status and priority.
              </p>
            </div>
          </div>

          <TaskActivityChart tasks={allTasks} />
        </div>

        {/* Priority Chart */}
        <div className="dashboard-card lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                Task Priorities
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Breakdown of tasks by priority level.
              </p>
            </div>
          </div>

          <TaskPriorityChart tasks={allTasks} />
        </div>
      </div>
    </div>
  );
}
