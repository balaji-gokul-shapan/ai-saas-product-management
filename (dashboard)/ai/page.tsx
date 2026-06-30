"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Bot, User, Loader2, BrainCircuit } from "lucide-react";
import axios from "axios";
import { useSession } from "next-auth/react";

interface Message {
  role: "user" | "ai";
  text: string;
}

export default function AIPage() {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: `Hello ${session?.user?.name || "there"}! I'm your AI Workspace Assistant. How can I help you manage your projects today?`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setLoading(true);

    try {
      const response = await axios.post("/api/ai/chat", {
        prompt: userMessage,
        context: {
          current_page: "AI Assistant",
        },
      });

      setMessages((prev) => [...prev, { role: "ai", text: response.data.text }]);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to connect to AI. Please check your terminal for details.";
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: `Error: ${errorMessage}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
          <Sparkles className="size-8" />
        </div>
        <div>
          <h1 className="text-4xl font-bold tracking-tight">AI Assistant</h1>
          <p className="text-muted-foreground">
            Smart insights and automation for your projects.
          </p>
        </div>
      </div>

      {/* Chat Area */}
      <div className="dashboard-card flex flex-1 flex-col overflow-hidden p-0">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-start gap-4 ${
                msg.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${
                  msg.role === "ai"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {msg.role === "ai" ? <Bot className="size-5" /> : <User className="size-5" />}
              </div>
              <div
                className={`max-w-[80%] rounded-2xl px-5 py-4 text-sm leading-relaxed shadow-sm ${
                  msg.role === "ai"
                    ? "bg-muted/50 text-foreground"
                    : "bg-primary text-primary-foreground"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-start gap-4">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm animate-pulse">
                <Bot className="size-5" />
              </div>
              <div className="flex h-12 items-center gap-2 rounded-2xl bg-muted/50 px-5 text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                <span>Thinking...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-border bg-muted/20 p-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Ask me to generate a task list, summarize a project, or suggest ideas..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="h-16 w-full rounded-2xl border border-border bg-background pl-6 pr-16 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary shadow-sm"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:opacity-90 active:scale-95 disabled:opacity-50"
            >
              <Send className="size-4" />
            </button>
          </div>
          <p className="mt-3 text-center text-[10px] text-muted-foreground flex items-center justify-center gap-1">
            <BrainCircuit className="size-3" />
            Powered by Gemini Pro AI • For best results, be specific about your request.
          </p>
        </div>
      </div>
    </div>
  );
}
