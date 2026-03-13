"use client";

import { useEffect, useRef } from "react";
import { useChatStore } from "@/stores/chatStore";
import { MessageBubble } from "./MessageBubble";
import { StreamingIndicator } from "./StreamingIndicator";

export function ChatMessages() {
  const {
    messages,
    isStreaming,
    streamingContent,
    isLoadingMessages,
  } = useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  if (isLoadingMessages) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[var(--color-primary-400)] typing-dot" />
          <div className="w-2 h-2 rounded-full bg-[var(--color-primary-400)] typing-dot" />
          <div className="w-2 h-2 rounded-full bg-[var(--color-primary-400)] typing-dot" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {messages.map((msg) => (
          <MessageBubble key={msg._id} message={msg} />
        ))}

        {/* Streaming message */}
        {isStreaming && (
          <div>
            {streamingContent ? (
              <MessageBubble
                message={{
                  _id: "streaming",
                  conversationId: "",
                  role: "assistant",
                  content: streamingContent,
                  createdAt: new Date().toISOString(),
                }}
                isStreaming
              />
            ) : (
              <StreamingIndicator />
            )}
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
