import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  BarChart3,
  Zap,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <main className="
    -h-screen bg-background text-foreground">
      {/* Navbar */}
      <header className="fixed top-0 z-50 w-full border-b border-border bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold tracking-tight">
            Task<span className="text-gradient">Flow</span>
          </Link>

          {/* Nav */}
          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm text-muted-foreground transition hover:text-foreground"
            >
              Features
            </a>

            <a
              href="#about"
              className="text-sm text-muted-foreground transition hover:text-foreground"
            >
              About
            </a>

            <a
              href="#pricing"
              className="text-sm text-muted-foreground transition hover:text-foreground"
            >
              Pricing
            </a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden rounded-xl px-5 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground md:block"
            >
              Login
            </Link>

            <Link
              href="./dashboard"
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Get Started
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 pt-32">
        {/* Background Glow */}
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-6xl text-center">
          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2 text-sm text-muted-foreground">
            <Sparkles className="size-4 text-primary" />
            AI-Powered Project Management SaaS
          </div>

          {/* Heading */}
          <h1 className="mx-auto max-w-5xl text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            Manage Projects
            <span className="text-gradient"> Smarter with AI</span>
          </h1>

          {/* Description */}
          <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-muted-foreground md:text-xl">
            Collaborate with teams, manage tasks in real-time, automate
            workflows, and improve productivity using intelligent AI-powered
            tools.
          </p>

          {/* Buttons */}
          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-8 py-4 text-base font-semibold text-primary-foreground transition hover:scale-[1.02]"
            >
              Start Free
              <ArrowRight className="size-5" />
            </Link>

            <button className="glass rounded-2xl px-8 py-4 text-base font-semibold transition hover:bg-white/10">
              Live Demo
            </button>
          </div>

          {/* Stats */}
          <div className="mt-20 grid gap-6 md:grid-cols-3">
            <div className="dashboard-card">
              <h3 className="text-4xl font-bold">50K+</h3>

              <p className="mt-2 text-muted-foreground">Active Teams</p>
            </div>

            <div className="dashboard-card">
              <h3 className="text-4xl font-bold">99.9%</h3>

              <p className="mt-2 text-muted-foreground">System Uptime</p>
            </div>

            <div className="dashboard-card">
              <h3 className="text-4xl font-bold">4.9/5</h3>

              <p className="mt-2 text-muted-foreground">User Satisfaction</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border px-6 py-28">
        <div className="mx-auto max-w-7xl">
          {/* Heading */}
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-5xl font-bold tracking-tight">
              Everything your team needs
            </h2>

            <p className="mt-6 text-lg text-muted-foreground">
              Powerful collaboration tools designed for modern product teams and
              startups.
            </p>
          </div>

          {/* Cards */}
          <div className="mt-20 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            <div className="dashboard-card">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Zap className="size-7" />
              </div>

              <h3 className="mt-6 text-2xl font-semibold">
                AI Task Generation
              </h3>

              <p className="mt-4 leading-7 text-muted-foreground">
                Automatically generate tasks, sprint plans and workflows using
                AI.
              </p>
            </div>

            <div className="dashboard-card">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <CheckCircle2 className="size-7" />
              </div>

              <h3 className="mt-6 text-2xl font-semibold">
                Real-Time Collaboration
              </h3>

              <p className="mt-4 leading-7 text-muted-foreground">
                Collaborate instantly with live updates, comments and
                notifications.
              </p>
            </div>

            <div className="dashboard-card">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <BarChart3 className="size-7" />
              </div>

              <h3 className="mt-6 text-2xl font-semibold">
                Analytics Dashboard
              </h3>

              <p className="mt-4 leading-7 text-muted-foreground">
                Track productivity, performance and project progress with
                advanced insights.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
