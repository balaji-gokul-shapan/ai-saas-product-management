"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Calendar, FileText, Search, Filter, X, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import CreateProjectModal from "@/components/create-project-modal";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdownMenu";
import axios from "axios";
import clsx from "clsx";

interface Project {
  _id: string;
  name: string;
  description: string;
  color: string;
  status: string;
  createdAt: string;
  startDate?: string;
  endDate?: string;
}

interface ProjectsResponse {
  data: Project[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const ITEMS_PER_PAGE = 10;

export default function ProjectsClient() {
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const queryClient = useQueryClient();

  // Fetch projects
  const { data, isLoading, error } = useQuery({
    queryKey: ["projects", page, searchQuery, statusFilter],
    queryFn: async (): Promise<ProjectsResponse> => {
      const response = await axios.get("/api/projects", {
        params: {
          page,
          limit: ITEMS_PER_PAGE,
          search: searchQuery,
          status: statusFilter !== "all" ? statusFilter : undefined,
        },
      });
      return response.data;
    },
  });

  // Create project mutation
  const createMutation = useMutation({
    mutationFn: async (projectData: {
      name: string;
      description: string;
      color: string;
      startDate?: string;
      endDate?: string;
    }) => {
      const response = await axios.post("/api/projects/create", projectData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setIsModalOpen(false);
    },
  });

  // Update project mutation
  const updateMutation = useMutation({
    mutationFn: async (projectData: {
      id: string;
      name: string;
      description: string;
      status: string;
      color: string;
      startDate?: string;
      endDate?: string;
    }) => {
      const { id, ...data } = projectData;
      const response = await axios.patch(`/api/projects/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setEditingProject(null);
      setIsModalOpen(false);
    },
  });

  // Delete project mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await axios.delete(`/api/projects/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  const handleCreateOrUpdateProject = async (formData: {
    name: string;
    description: string;
    status: string;
    color: string;
  }) => {
    if (editingProject) {
      await updateMutation.mutateAsync({
        id: editingProject._id,
        ...formData,
      });
    } else {
      await createMutation.mutateAsync(formData);
    }
  };

  const handleEditClick = (project: Project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id: string) => {
    if (confirm("Are you sure you want to delete this project?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-8 p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Projects</h1>
          <p className="mt-2 text-muted-foreground">
            Manage and track all your active projects in one place.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingProject(null);
            setIsModalOpen(true);
          }}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg transition hover:opacity-90 active:scale-95"
        >
          <Plus className="size-5" />
          Create Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        {/* <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="h-14 w-1/2 rounded-2xl border border-border bg-destructive pl-12 pr-4 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div> */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center w-fit gap-3 rounded-2xl border border-border bg-card px-4 py-2 h-14 outline-none transition hover:border-primary focus:ring-1 focus:ring-primary">
              <Filter className="size-5 text-muted-foreground" />
              <span className="text-sm font-medium capitalize">
                {statusFilter === "all" ? "All Status" : statusFilter}
              </span>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onClick={() => { setStatusFilter("all"); setPage(1); }}>
              All Status
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => { setStatusFilter("active"); setPage(1); }}>
              Active
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => { setStatusFilter("archived"); setPage(1); }}>
              Archived
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Projects Table */}
      <div className="dashboard-card overflow-hidden">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : error ? (
          <div className="flex h-64 flex-col items-center justify-center text-red-500">
            <X className="mb-2 size-8" />
            <p>Failed to load projects. Please try again.</p>
          </div>
        ) : !data?.data?.length ? (
          <div className="flex h-64 flex-col items-center justify-center text-muted-foreground">
            <FileText className="mb-2 size-10 opacity-20" />
            <p>No projects found. Create your first project to get started!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="px-6 py-4 font-semibold">Project Name</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Schedule</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.data.map((project) => (
                  <tr
                    key={project._id}
                    className="group hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div
                          className="size-10 rounded-xl shadow-inner"
                          style={{ backgroundColor: project.color }}
                        />
                        <div>
                          <p className="font-bold text-foreground">
                            {project.name}
                          </p>
                          <p className="max-w-[250px] truncate text-xs text-muted-foreground">
                            {project.description || "No description"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={clsx(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider",
                          project.status === "active"
                            ? "bg-green-500/15 text-green-700 dark:text-green-400"
                            : "bg-gray-500/15 text-gray-700 dark:text-gray-400"
                        )}
                      >
                        {project.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="inline md:flex items-center gap-2 text-xs">
                        <Calendar className="size-4" />
                        {project.startDate ? new Date(project.startDate).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "No start"}
                        {project.endDate && (
                          <span className="ml-1">- {new Date(project.endDate).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                        )}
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
                          <DropdownMenuItem onClick={() => handleEditClick(project)}>
                            <Pencil className="mr-2 size-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteClick(project._id)}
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

        {/* Pagination */}
        {data && data.pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border bg-muted/10 px-6 py-4">
            <p className="text-xs text-muted-foreground">
              Showing page {page} of {data.pagination.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold transition hover:bg-accent disabled:opacity-50"
              >
                Previous
              </button>
              <button
                disabled={page === data.pagination.totalPages}
                onClick={() => setPage(page + 1)}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold transition hover:bg-accent disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdateProject}
        isLoading={createMutation.isPending || updateMutation.isPending}
        initialData={editingProject}
      />
    </div>
  );
}
