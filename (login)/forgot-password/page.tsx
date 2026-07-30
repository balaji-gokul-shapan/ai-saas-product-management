"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { useState } from "react";

function getTokenFromResetUrl(resetUrl: string) {
  if (!resetUrl) return "";

  try {
    return new URL(resetUrl).searchParams.get("token") || "";
  } catch {
    return "";
  }
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    setDevResetUrl("");
    setPassword("");
    setConfirmPassword("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || data.message || "Unable to send reset link");
        return;
      }

      setMessage(data.message);
      setDevResetUrl(data.devResetUrl || "");
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetHere(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    const token = getTokenFromResetUrl(devResetUrl);

    if (!token) {
      setError("Reset token is missing. Request a new reset link first.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setResetLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to reset password");
        return;
      }

      setMessage("Password reset successfully. You can now sign in with your new password.");
      setDevResetUrl("");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setResetLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-12 text-foreground">
      <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl" />

      <div className="glass relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[32px] border border-border p-8 shadow-2xl">
        <div className="mb-10 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground">
              T
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Task<span className="text-gradient">Flow</span>
            </h1>
          </Link>
          <p className="mt-4 text-sm text-muted-foreground">
            Enter your email and we will send a reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">{error}</div>}
          {message && <div className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-500">{message}</div>}
          {devResetUrl && (
            <div className="rounded-lg border border-border bg-background p-3 text-sm">
              <p className="mb-2 font-medium">Development reset link</p>
              <Link href={devResetUrl} className="break-all text-primary hover:underline">
                {devResetUrl}
              </Link>
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none transition focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send Reset Link"}
            <Mail className="size-4" />
          </button>
        </form>

        {devResetUrl && (
          <form onSubmit={handleResetHere} className="mt-6 space-y-5 border-t border-border pt-6">
            <div>
              <h2 className="text-lg font-semibold">Reset here</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                This uses the same reset token, without changing the email reset flow.
              </p>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium">
                New Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none transition focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none transition focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={resetLoading}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              {resetLoading ? "Resetting..." : "Reset Password Here"}
              <CheckCircle2 className="size-4" />
            </button>
          </form>
        )}

        <Link href="/login" className="mt-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>
      </div>
    </main>
  );
}