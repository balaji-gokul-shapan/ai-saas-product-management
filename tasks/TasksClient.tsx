'use client';

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import { Plus, Search, Filter, Calendar, MoreHorizontal, CheckCircle2, Clock, AlertCircle, Trash2, Pencil, User } from "lucide-react";
import CreateTaskModal from "@/components/create-task-modal";
import clsx from "clsx";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdownMenu";

interface Task {
    _id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    createdAt: string;
    updatedAt: string;
    assignedTo?: string;
    projectId: string;
    startDate?: string;
    endDate?: string;
}

interface TaskResponse {
    data: Task[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

const ITEMS_PER_PAGE = 10;

export default function TaskClient() {
    const [page, setPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const queryClient = useQueryClient();

    // Fetch tasks
    const { data, isLoading, error } = useQuery({
        queryKey: ["Tasks", page, searchQuery, statusFilter],
        queryFn: async (): Promise<TaskResponse> => {
            const response = await axios.get("/api/tasks", {
                params: {
                    page,
                    limit: ITEMS_PER_PAGE,
                    search: searchQuery,
                    status: statusFilter !== "all" ? statusFilter : undefined,
                }
            });
            return response.data;
        }
    });

    // Create task mutation
    const createMutation = useMutation({
        mutationFn: async (taskData: any) => {
            const response = await axios.post("/api/tasks", taskData);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["Tasks"] });
            setIsModalOpen(false);
        },
    });

    // update
    const updateMutation = useMutation({
        mutationFn: async ({id, updateData}: {id: string, updateData: any}) => {
            const response = await axios.patch(`/api/tasks/${id}`, updateData);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["Tasks"] });
            setEditingTask(null);
            setIsModalOpen(false);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string)=> {
            const response = await axios.delete(`/api/tasks/${id}`);
            return response.data;
        },
        onSuccess: ()=>{
            queryClient.invalidateQueries({ queryKey: ["Tasks"] });
            setIsModalOpen(false);
        }
    });

    const handleCreateOrUpdateTask = async (formData: {
        title: string;
        description: string;
        status: string;
        priority: string;
        projectId: string;
        assignedTo?: string;
        startDate?: string;
        endDate?: string;
    }) => {
        if(editingTask){
            await updateMutation.mutateAsync({
                id: editingTask._id,
                updateData: formData,
            });
        }else{
            await createMutation.mutateAsync(formData);
        }
    }


    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "urgent": return "bg-red-500/10 text-red-600";
            case "high": return "bg-orange-500/10 text-orange-600";
            case "medium": return "bg-blue-500/10 text-blue-600";
            default: return "bg-slate-500/10 text-slate-600";
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "done": return <CheckCircle2 className="size-4 text-green-500" />;
            case "in-progress": return <Clock className="size-4 text-blue-500" />;
            case "review": return <AlertCircle className="size-4 text-orange-500" />;
            default: return <Clock className="size-4 text-slate-400" />;
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight">Tasks</h1>
                    <p className="mt-2 text-muted-foreground">
                        Keep track of your individual tasks and deadlines.
                    </p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg transition hover:opacity-90 active:scale-95"
                >
                    <Plus className="size-5" />
                    New Task
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        className="h-14 w-full rounded-2xl border border-border bg-card pl-12 pr-4 text-sm outline-none transition focus:border-primary"
                    />
                </div>
                {/* <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-2 h-14">
                    <Filter className="size-5 text-muted-foreground" />
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                        className="bg-transparent text-sm font-medium outline-none cursor-pointer"
                    >
                        <option value="all">All Status</option>
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="review">Review</option>
                        <option value="done">Done</option>
                    </select>
                </div> */}
                  <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-2 h-14 outline-none transition hover:border-primary focus:ring-1 focus:ring-primary">
                              <Filter className="size-5 text-muted-foreground" />
                              <span className="text-sm font-medium capitalize">
                                {statusFilter === "all" ? "All Status" :    statusFilter}
                              </span>
                            </button>
                          </DropdownMenuTrigger>
                
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem onClick={() => { setStatusFilter("all"); setPage(1); }}>
                              All Status
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setStatusFilter("todo"); setPage(1); }}>
                              To Do
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setStatusFilter("in-progress"); setPage(1); }}>
                              In Progress
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setStatusFilter("review"); setPage(1); }}>
                              Review
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setStatusFilter("done"); setPage(1); }}>
                              Done
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
            </div>

            {/* Tasks Table */}
            <div className="dashboard-card overflow-hidden">
                {isLoading ? (
                    <div className="flex h-64 items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                    </div>
                ) : !data?.data?.length ? (
                    <div className="flex h-64 flex-col items-center justify-center text-muted-foreground italic">
                        <p>No tasks found. Create one to get started!</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border bg-muted/30">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Task</th>
                                    <th className="px-6 py-4 font-semibold">Status</th>
                                    <th className="px-6 py-4 font-semibold">Priority</th>
                                    <th className="px-6 py-4 font-semibold">Schedule</th>
                                    <th className="px-6 py-4 font-semibold">Assigned To</th>
                                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {data.data.map((task) => (
                                    <tr key={task._id} className="group hover:bg-muted/20 transition-colors">
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-bold text-foreground capitalize">{task.title}</p>
                                                <p className="max-w-[300px] truncate text-xs text-muted-foreground">
                                                    {task.description || "No description provided"}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 font-medium capitalize">
                                                {getStatusIcon(task.status)}
                                                {task.status.replace("-", " ")}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={clsx(
                                                "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                                                getPriorityColor(task.priority)
                                            )}>
                                                {task.priority}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">
                                            <div className="flex items-center gap-2 text-xs">
                                                <Calendar className="size-4" />
                                                {task.startDate ? new Date(task.startDate).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "No start"}
                                                {task.endDate && (
                                                    <span className="ml-1">- {new Date(task.endDate).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">
                                            <div className="flex items-center gap-2 text-xs">
                                                <User className="size-4" />
                                                {task?.assignedTo}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <button className="inline-flex size-10 items-center justify-center rounded-xl transition hover:bg-accent active:scale-95">
                                                        <MoreHorizontal className="size-5" />
                                                    </button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-40">
                                                    <DropdownMenuItem onClick={() => {
                                                        setEditingTask(task);
                                                        setIsModalOpen(true);
                                                    }}>
                                                        <Pencil className="mr-2 size-4" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem 
                                                        onClick={() => {
                                                            if (confirm("Are you sure you want to delete this task?")) {
                                                                deleteMutation.mutate(task._id);
                                                            }
                                                        }}
                                                        className="text-red-500 focus:text-red-500"
                                                    >
                                                        <Trash2 className="mr-2 size-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <CreateTaskModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingTask(null);
                }}
                onSubmit={handleCreateOrUpdateTask}
                isLoading={createMutation.isPending || updateMutation.isPending}
                initialData={editingTask}
            />
        </div>
    );
}