"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MessageSquare, Sparkles, BookOpen, Mail, PanelLeft } from "lucide-react";
import { useChatStore } from "@/stores/chatStore";
import { ModelSelector } from "./ModelSelector";
import { ChatInput } from "./ChatInput";

const SUGGESTIONS = [
  {
    icon: Sparkles,
    title: "Explain a concept",
    prompt: "Can you explain how machine learning works in simple terms?",
  },
  {
    icon: Mail,
    title: "Help me write",
    prompt:
      "Help me write a professional email to my team about an upcoming project deadline",
  },
  {
    icon: BookOpen,
    title: "Summarize content",
    prompt: "What are the key differences between Python and JavaScript?",
  },
];

export function WelcomeScreen() {
  const {
    selectedModel,
    apiKeys,
    addConversation,
    setActiveConversation,
    addMessage,
    setStreaming,
    appendStreamingContent,
    resetStreamingContent,
    updateConversation,
    sidebarOpen,
    toggleSidebar,
  } = useChatStore();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSuggestion = async (prompt: string) => {
    if (isSubmitting || !apiKeys) return;
    setIsSubmitting(true);

    try {
      // Create conversation
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: selectedModel }),
      });
      if (!res.ok) throw new Error("Failed to create conversation");
      const convo = await res.json();
      addConversation(convo);
      setActiveConversation(convo._id);

      // Add optimistic user message
      addMessage({
        _id: `temp-${Date.now()}`,
        conversationId: convo._id,
        role: "user",
        content: prompt,
        createdAt: new Date().toISOString(),
      });

      // Start streaming
      setStreaming(true);
      resetStreamingContent();

      const chatRes = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: convo._id,
          message: prompt,
          model: selectedModel,
          baseUrl: apiKeys.baseUrl,
          authToken: apiKeys.authToken,
        }),
      });

      if (!chatRes.ok) throw new Error("Failed to send message");

      const reader = chatRes.body?.getReader();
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
              updateConversation(convo._id, { title: parsed.title });
            }
          } catch {
            // skip
          }
        }
      }

      if (fullContent) {
        addMessage({
          _id: `assistant-${Date.now()}`,
          conversationId: convo._id,
          role: "assistant",
          content: fullContent,
          model: selectedModel,
          createdAt: new Date().toISOString(),
        });
      }
    } catch {
      toast.error("Failed to start conversation");
    } finally {
      setStreaming(false);
      resetStreamingContent();
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header with sidebar toggle and model selector */}
      <header className="flex items-center justify-between px-4 py-3 shrink-0">
        {!sidebarOpen && (
          <button
            onClick={toggleSidebar}
            className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--color-chat-sidebar-hover)] text-[var(--color-text-secondary)] transition-colors"
          >
            <PanelLeft className="w-5 h-5" />
          </button>
        )}
        <div className="flex-1" />
        <ModelSelector />
      </header>

      {/* Center content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-6" style={{ background: "linear-gradient(to bottom, #2a8ca3, #1a5d73)" }}>
          <MessageSquare className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)] tracking-tight mb-2">
          How can I help you today?
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)] mb-8">
          Start a conversation or try one of these suggestions
        </p>

        {/* Suggestions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-2xl">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion.title}
              onClick={() => handleSuggestion(suggestion.prompt)}
              disabled={isSubmitting}
              className="flex flex-col items-start gap-2 p-4 rounded-xl border border-[var(--color-neutral-200)] bg-[var(--color-neutral-0)] hover:bg-[var(--color-neutral-50)] hover:border-[var(--color-primary-300)] transition-all text-left group disabled:opacity-50"
            >
              <suggestion.icon className="w-5 h-5 text-[var(--color-primary-500)] group-hover:text-[var(--color-primary-400)] transition-colors" />
              <span className="text-sm font-medium text-[var(--color-text-primary)]">
                {suggestion.title}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <ChatInput />
    </div>
  );
}
