"use client";

import ReactMarkdown from "react-markdown";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Message } from "@/types";

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
}

export function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex gap-3",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {/* Avatar - assistant only */}
      {!isUser && (
        <div className="shrink-0 w-8 h-8 rounded-full bg-gradient-to-b from-[#2a8ca3] to-[#1a5d73] flex items-center justify-center mt-1">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}

      {/* Bubble */}
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
          isUser
            ? "bg-[var(--color-chat-user-bubble)] text-[var(--color-chat-user-text)] rounded-br-md"
            : "bg-[var(--color-chat-ai-bubble)] text-[var(--color-chat-ai-text)] rounded-bl-md shadow-sm border border-[var(--color-neutral-200)]"
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className={cn("prose-chat", isStreaming && "streaming-cursor")}>
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        )}
      </div>

      {/* Avatar - user only */}
      {isUser && (
        <div className="shrink-0 w-8 h-8 rounded-full bg-[var(--color-neutral-200)] flex items-center justify-center mt-1">
          <User className="w-4 h-4 text-[var(--color-text-secondary)]" />
        </div>
      )}
    </div>
  );
}
