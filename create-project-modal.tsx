"use client";

import * as React from "react";
import { useState } from "react";
import { X } from "lucide-react";
import DateTimePicker from "./date-time-picker";

function toDateTimeLocal(value?: string | Date | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 16);
}

interface ProjectFormData {
  name: string;
  description: string;
  status: string;
  color: string;
  startDate?: string;
  endDate?: string;
}

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ProjectFormData) => Promise<void>;
  isLoading?: boolean;
  initialData?: ProjectFormData | null;
}

export default function CreateProjectModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  initialData = null,
}: CreateProjectModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "active",
    color: "#3B82F6",
    startDate: "",
    endDate: "",
  });
  const [error, setError] = useState("");

  // Sync initialData with formData
  React.useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        description: initialData.description || "",
        status: initialData.status || "active",
        color: initialData.color || "#3B82F6",
        startDate: toDateTimeLocal(initialData.startDate),
        endDate: toDateTimeLocal(initialData.endDate),
      });
    } else {
      setFormData({ name: "", description: "", status: "active", color: "#3B82F6", startDate: "", endDate: "" });
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Project name is required");
      return;
    }

    if (formData.startDate && formData.endDate && new Date(formData.endDate) < new Date(formData.startDate)) {
      setError("Project end date must be after start date");
      return;
    }

    try {
      await onSubmit(formData);
      setFormData({ name: "", description: "", status: "active", color: "#3B82F6", startDate: "", endDate: "" });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save project");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-background border border-border p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">
            {initialData ? "Edit Project" : "Create Project"}
          </h2>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex size-10 items-center justify-center rounded-lg transition hover:bg-accent disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
              {error}
            </div>
          )}

          {/* Project Name */}
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-semibold">
              Project Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              placeholder="Enter project name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              disabled={isLoading}
              className="h-10 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary disabled:opacity-50"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="mb-2 block text-sm font-semibold">
              Description
            </label>
            <textarea
              id="description"
              placeholder="Enter project description (optional)"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              disabled={isLoading}
              className="h-24 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary disabled:opacity-50 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="startDate" className="mb-2 block text-sm font-semibold">
                Start Date & Time
              </label>
              <DateTimePicker
                id="startDate"
                value={formData.startDate}
                onChange={(value) => setFormData({ ...formData, startDate: value })}
                disabled={isLoading}
                placeholder="Pick start date"
              />
            </div>
            <div>
              <label htmlFor="endDate" className="mb-2 block text-sm font-semibold">
                End Date & Time
              </label>
              <DateTimePicker
                id="endDate"
                value={formData.endDate}
                onChange={(value) => setFormData({ ...formData, endDate: value })}
                disabled={isLoading}
                placeholder="Pick end date"
              />
            </div>
          </div>
          {/* Color & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="color" className="mb-2 block text-sm font-semibold">
                Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="color"
                  type="color"
                  value={formData.color}
                  onChange={(e) =>
                    setFormData({ ...formData, color: e.target.value })
                  }
                  disabled={isLoading}
                  className="h-10 w-full cursor-pointer rounded-xl border border-border bg-background p-1 disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Status
              </label>
              <div className="flex gap-2">
                {[
                  { label: "Active", value: "active" },
                  { label: "Archived", value: "archived" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, status: option.value })}
                    className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      formData.status === option.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-accent"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 rounded-xl border border-border bg-background px-4 py-2 text-sm font-semibold transition hover:bg-accent disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              {isLoading ? (initialData ? "Saving..." : "Creating...") : (initialData ? "Save Changes" : "Create Project")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
