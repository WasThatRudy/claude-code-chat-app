"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { ArrowUp, Square } from "lucide-react";
import { useChatStore } from "@/stores/chatStore";
import { cn } from "@/lib/utils";

export function ChatInput() {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const {
    activeConversationId,
    selectedModel,
    isStreaming,
    apiKeys,
    setStreaming,
    addMessage,
    appendStreamingContent,
    resetStreamingContent,
    addConversation,
    setActiveConversation,
    updateConversation,
  } = useChatStore();

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 200) + "px";
    }
  }, [input]);

  const handleStop = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  const handleSubmit = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming || !apiKeys) return;

    setInput("");

    let conversationId = activeConversationId;

    // Create conversation if needed
    if (!conversationId) {
      try {
        const res = await fetch("/api/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: selectedModel }),
        });
        if (!res.ok) throw new Error("Failed to create conversation");
        const convo = await res.json();
        conversationId = convo._id;
        addConversation(convo);
        setActiveConversation(convo._id);
      } catch {
        toast.error("Failed to create conversation");
        setInput(trimmed);
        return;
      }
    }

    // Add optimistic user message
    const tempUserMsg = {
      _id: `temp-${Date.now()}`,
      conversationId: conversationId!,
      role: "user" as const,
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    addMessage(tempUserMsg);

    // Start streaming
    setStreaming(true);
    resetStreamingContent();

    const abort = new AbortController();
    abortRef.current = abort;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          message: trimmed,
          model: selectedModel,
          baseUrl: apiKeys.baseUrl,
          authToken: apiKeys.authToken,
        }),
        signal: abort.signal,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to send message");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);

          if (data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);
            if (parsed.text) {
              fullContent += parsed.text;
              appendStreamingContent(parsed.text);
            }
            if (parsed.title) {
              updateConversation(conversationId!, { title: parsed.title });
            }
            if (parsed.error) {
              toast.error(parsed.error);
            }
          } catch {
            // Skip unparseable lines
          }
        }
      }

      // Add the complete assistant message
      if (fullContent) {
        addMessage({
          _id: `assistant-${Date.now()}`,
          conversationId: conversationId!,
          role: "assistant",
          content: fullContent,
          model: selectedModel,
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        // User cancelled
      } else {
        toast.error(
          err instanceof Error ? err.message : "Failed to send message"
        );
      }
    } finally {
      setStreaming(false);
      resetStreamingContent();
      abortRef.current = null;
    }
  }, [
    input,
    isStreaming,
    apiKeys,
    activeConversationId,
    selectedModel,
    addMessage,
    setStreaming,
    appendStreamingContent,
    resetStreamingContent,
    addConversation,
    setActiveConversation,
    updateConversation,
  ]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="shrink-0 border-t border-[var(--color-neutral-200)] bg-[var(--color-chat-header-bg)] backdrop-blur-sm px-4 py-3">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-end gap-2 bg-[var(--color-chat-input-bg)] border border-[var(--color-chat-input-border)] rounded-2xl px-4 py-2 focus-within:ring-2 focus-within:ring-[var(--color-primary-400)] focus-within:border-transparent transition-all">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Claude..."
            rows={1}
            disabled={isStreaming}
            className="flex-1 resize-none bg-transparent text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none py-1.5 max-h-[200px]"
          />
          {isStreaming ? (
            <button
              onClick={handleStop}
              className="shrink-0 w-8 h-8 rounded-full bg-[var(--color-text-secondary)] flex items-center justify-center hover:bg-[var(--color-text-primary)] transition-colors"
            >
              <Square className="w-3.5 h-3.5 text-white fill-white" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!input.trim()}
              className={cn(
                "shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                input.trim()
                  ? "bg-[var(--color-primary-500)] hover:bg-[var(--color-primary-600)] text-white"
                  : "bg-[var(--color-neutral-200)] text-[var(--color-neutral-400)] cursor-not-allowed"
              )}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          )}
        </div>
        <p className="text-center text-xs text-[var(--color-text-secondary)] mt-2">
          Claude can make mistakes. Please verify important information.
        </p>
      </div>
    </div>
  );
}
