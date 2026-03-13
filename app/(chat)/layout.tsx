"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useChatStore } from "@/stores/chatStore";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, Loader2, LogOut } from "lucide-react";

function ApiKeySetup() {
  const router = useRouter();
  const { setApiKeys } = useChatStore();
  const [baseUrl, setBaseUrl] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!baseUrl.trim() || !authToken.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      // Validate by making a test request
      const res = await fetch("/api/auth/validate-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl: baseUrl.trim().replace(/\/$/, ""),
          authToken: authToken.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "Invalid API credentials");
        return;
      }

      setApiKeys({
        baseUrl: baseUrl.trim().replace(/\/$/, ""),
        authToken: authToken.trim(),
      });
      toast.success("API keys saved!");
    } catch {
      toast.error("Failed to validate API keys");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-dvh bg-[var(--color-chat-bg)]">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: "linear-gradient(to bottom, #2a8ca3, #1a5d73)" }}
          >
            <KeyRound className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] tracking-tight">
            Set Up API Keys
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-2">
            Enter your API credentials to start chatting. Keys are stored locally in your browser.
          </p>
        </div>

        <div className="bg-[var(--color-neutral-0)] rounded-2xl shadow-lg border border-[var(--color-neutral-200)] p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="baseUrl">API Base URL</Label>
              <Input
                id="baseUrl"
                type="url"
                placeholder="https://api.anthropic.com"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="authToken">API Key</Label>
              <Input
                id="authToken"
                type="password"
                placeholder="sk-ant-..."
                value={authToken}
                onChange={(e) => setAuthToken(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-base font-semibold rounded-xl"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Validating...
                </>
              ) : (
                "Save & Continue"
              )}
            </Button>
          </form>

          <p className="mt-4 text-xs text-center text-[var(--color-text-secondary)]">
            Your API keys are stored only in this browser&apos;s localStorage and are never saved on the server.
          </p>

          <button
            onClick={handleLogout}
            className="mt-4 w-full flex items-center justify-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setConversations, setLoadingConversations, apiKeys, initApiKeys } = useChatStore();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    initApiKeys();
    setInitialized(true);
  }, [initApiKeys]);

  useEffect(() => {
    if (!apiKeys) return;

    async function loadConversations() {
      setLoadingConversations(true);
      try {
        const res = await fetch("/api/conversations");
        if (res.ok) {
          const data = await res.json();
          setConversations(data);
        }
      } catch {
        // silently fail
      } finally {
        setLoadingConversations(false);
      }
    }
    loadConversations();
  }, [apiKeys, setConversations, setLoadingConversations]);

  if (!initialized) return null;

  if (!apiKeys) {
    return <ApiKeySetup />;
  }

  return (
    <div className="flex h-dvh bg-[var(--color-chat-bg)]">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0">{children}</main>
    </div>
  );
}
