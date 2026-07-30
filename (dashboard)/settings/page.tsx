"use client";

import { useState } from "react";
import { User, Mail, Shield, Save } from "lucide-react";
import { useSession } from "next-auth/react";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: session?.user?.name || "",
    email: session?.user?.email || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    // Placeholder for actual update logic
    // In a real app, you would call an API route here
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }, 1000);
  };

  return (
    <div className="w-[95%] mx-auto space-y-8">
      <div className="max-w-4xl space-y-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">
            Account Settings
          </h1>
          <p className="mt-2 text-muted-foreground">
            Manage your account preferences and profile information.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Profile Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="dashboard-card space-y-6">
              <h3 className="text-lg font-semibold">Profile Information</h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                {success && (
                  <div className="rounded-lg bg-green-500/10 p-3 text-sm text-green-500">
                    Settings updated successfully!
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-medium text-muted-foreground">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm outline-none transition focus:border-primary"
                      placeholder="Your Name"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-muted-foreground">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="email"
                      value={formData.email}
                      disabled
                      className="h-10 w-full rounded-xl border border-border bg-muted/50 pl-10 pr-4 text-sm outline-none cursor-not-allowed"
                      placeholder="your@email.com"
                    />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground italic">
                    Email cannot be changed manually for security.
                  </p>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                  >
                    <Save className="size-4" />
                    {loading ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Account Status Sidebar */}
          <div className="space-y-6">
            <div className="dashboard-card">
              <h3 className="text-lg font-semibold mb-4">Account Status</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Shield className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold capitalize">
                      {(session?.user as any)?.role || "User"}
                    </p>
                    <p className="text-xs text-muted-foreground">Role Level</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
