"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CalendarDays, Clock3, Columns3, FolderKanban, GripVertical, ListChecks } from "lucide-react";
import { toast } from "sonner";

type CalendarItem = {
  id: string;
  type: "project" | "task";
  title: string;
  description?: string;
  projectName: string;
  color: string;
  status: string;
  priority?: string;
  assignedTo?: string;
  startDate?: string | null;
  endDate?: string | null;
  sortDate: string;
};

type KanbanTask = {
  id: string;
  title: string;
  description?: string;
  projectName: string;
  color: string;
  status: string;
  priority?: string;
  assignedTo?: string;
  startDate?: string | null;
  endDate?: string | null;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(value?: string | null) {
  if (!value) return "No time";
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getStatusClass(status: string) {
  switch (status) {
    case "done":
      return "bg-green-500/10 text-green-600";
    case "in-progress":
      return "bg-blue-500/10 text-blue-600";
    case "review":
      return "bg-orange-500/10 text-orange-600";
    case "active":
      return "bg-emerald-500/10 text-emerald-600";
    case "archived":
      return "bg-slate-500/10 text-slate-600";
    default:
      return "bg-muted text-muted-foreground";
  }
}

const columns = [
  { key: "todo", label: "To Do" },
  { key: "in-progress", label: "In Progress" },
  { key: "review", label: "Review" },
  { key: "done", label: "Done" },
];

function KanbanColumn({
  column,
  tasks,
}: {
  column: { key: string; label: string };
  tasks: KanbanTask[];
}) {
  const { isOver, setNodeRef } = useDroppable({ id: column.key });

  return (
    <section
      ref={setNodeRef}
      className={`rounded-2xl border border-border bg-card p-4 transition ${isOver ? "ring-2 ring-primary" : ""}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">{column.label}</h2>
        <span className="rounded-full bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground">
          {tasks.length}
        </span>
      </div>

      <div className="min-h-40 space-y-3">
        {tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
            Drop tasks here
          </div>
        ) : (
          tasks.map((task) => <KanbanCard key={task.id} task={task} />)
        )}
      </div>
    </section>
  );
}

function KanbanCard({ task }: { task: KanbanTask }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { status: task.status },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`rounded-xl border border-border bg-background p-4 shadow-sm transition ${
        isDragging ? "z-50 scale-[1.02] opacity-80 shadow-xl" : ""
      }`}
    >
      <div className="mb-3 flex items-center gap-2">
        <div className="h-1.5 flex-1 rounded-full" style={{ backgroundColor: task.color }} />
        <button
          type="button"
          className="cursor-grab rounded-lg p-1 text-muted-foreground transition hover:bg-accent active:cursor-grabbing"
          aria-label={`Drag ${task.title}`}
          {...listeners}
          {...attributes}
        >
          <GripVertical className="size-4" />
        </button>
      </div>
      <h3 className="font-semibold leading-tight">{task.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
        {task.description || "No description"}
      </p>
      <div className="mt-4 space-y-2 text-xs text-muted-foreground">
        <p>Project: {task.projectName}</p>
        {task.assignedTo && <p>Assigned: {task.assignedTo}</p>}
        <p>
          {task.startDate ? formatTime(task.startDate) : "No start"} - {task.endDate ? formatTime(task.endDate) : "No end"}
        </p>
      </div>
      {task.priority && (
        <span className="mt-4 inline-flex rounded-full bg-muted px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
          {task.priority}
        </span>
      )}
    </article>
  );
}

export default function CalendarClient({
  items,
  tasks,
}: {
  items: CalendarItem[];
  tasks: KanbanTask[];
}) {
  const [view, setView] = useState<"calendar" | "kanban">("calendar");
  const [kanbanTasks, setKanbanTasks] = useState(tasks);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const groupedItems = useMemo(() => {
    return items.reduce<Record<string, CalendarItem[]>>((groups, item) => {
      const key = new Date(item.sortDate).toDateString();
      groups[key] = groups[key] || [];
      groups[key].push(item);
      return groups;
    }, {});
  }, [items]);

  const tasksByStatus = useMemo(() => {
    return columns.reduce<Record<string, KanbanTask[]>>((groups, column) => {
      groups[column.key] = kanbanTasks.filter((task) => task.status === column.key);
      return groups;
    }, {});
  }, [kanbanTasks]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const taskId = String(event.active.id);
    const nextStatus = event.over?.id ? String(event.over.id) : "";
    const task = kanbanTasks.find((item) => item.id === taskId);

    if (!task || !nextStatus || task.status === nextStatus) return;

    const previousTasks = kanbanTasks;
    setKanbanTasks((current) =>
      current.map((item) => (item.id === taskId ? { ...item, status: nextStatus } : item))
    );

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task status");
      }

      toast.success("Task status updated");
    } catch (error) {
      console.error("Failed to update task status:", error);
      setKanbanTasks(previousTasks);
      toast.error("Task status was not updated");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Calendar</h1>
          <p className="mt-2 text-muted-foreground">
            Switch between scheduled calendar planning and draggable task Kanban status tracking.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold">
            <CalendarDays className="size-5 text-primary" />
            {items.length} scheduled items
          </div>
          <div className="inline-flex rounded-2xl border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setView("calendar")}
              className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                view === "calendar" ? "bg-primary text-primary-foreground" : "hover:bg-accent"
              }`}
            >
              <CalendarDays className="size-4" />
              Calendar
            </button>
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                view === "kanban" ? "bg-primary text-primary-foreground" : "hover:bg-accent"
              }`}
            >
              <Columns3 className="size-4" />
              Kanban
            </button>
          </div>
        </div>
      </div>

      {view === "calendar" ? (
        items.length === 0 ? (
          <div className="dashboard-card flex min-h-72 flex-col items-center justify-center text-center text-muted-foreground">
            <CalendarDays className="mb-4 size-12 opacity-30" />
            <p className="font-medium text-foreground">No scheduled work yet</p>
            <p className="mt-2 text-sm">Add start and end date-time values when creating projects or tasks.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedItems).map(([date, dayItems]) => (
              <section key={date} className="dashboard-card">
                <div className="mb-5 flex items-center gap-3 border-b border-border pb-4">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <CalendarDays className="size-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">{formatDate(date)}</h2>
                    <p className="text-sm text-muted-foreground">{dayItems.length} item{dayItems.length === 1 ? "" : "s"}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {dayItems.map((item) => (
                    <div key={`${item.type}-${item.id}`} className="grid gap-4 rounded-2xl border border-border bg-background p-4 md:grid-cols-[1fr_auto] md:items-center">
                      <div className="flex gap-4">
                        <div className="mt-1 h-12 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <div className="min-w-0">
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                              {item.type === "project" ? <FolderKanban className="size-3" /> : <ListChecks className="size-3" />}
                              {item.type}
                            </span>
                            <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${getStatusClass(item.status)}`}>
                              {item.status.replace("-", " ")}
                            </span>
                          </div>
                          <h3 className="text-lg font-semibold">{item.title}</h3>
                          <p className="mt-1 text-sm text-muted-foreground">Project: {item.projectName}</p>
                          {item.type === "task" && item.assignedTo && (
                            <p className="mt-1 text-xs text-muted-foreground">Assigned to {item.assignedTo}</p>
                          )}
                        </div>
                      </div>

                      <div className="rounded-2xl bg-muted/60 px-4 py-3 text-sm md:min-w-56">
                        <div className="flex items-center gap-2 font-semibold">
                          <Clock3 className="size-4 text-primary" />
                          {formatTime(item.startDate)}
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">Ends {formatTime(item.endDate)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )
      ) : (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="grid gap-4 xl:grid-cols-4">
            {columns.map((column) => (
              <KanbanColumn key={column.key} column={column} tasks={tasksByStatus[column.key] || []} />
            ))}
          </div>
        </DndContext>
      )}
    </div>
  );
}