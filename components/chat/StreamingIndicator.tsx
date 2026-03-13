"use client";

import { Bot } from "lucide-react";

export function StreamingIndicator() {
  return (
    <div className="flex gap-3 justify-start">
      <div className="shrink-0 w-8 h-8 rounded-full bg-gradient-to-b from-[#2a8ca3] to-[#1a5d73] flex items-center justify-center mt-1">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="bg-[var(--color-chat-ai-bubble)] border border-[var(--color-neutral-200)] rounded-2xl rounded-bl-md px-4 py-4 shadow-sm">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[var(--color-primary-400)] typing-dot" />
          <div className="w-2 h-2 rounded-full bg-[var(--color-primary-400)] typing-dot" />
          <div className="w-2 h-2 rounded-full bg-[var(--color-primary-400)] typing-dot" />
        </div>
      </div>
    </div>
  );
}
