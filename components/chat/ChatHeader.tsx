"use client";

import { useChatStore } from "@/stores/chatStore";
import { ModelSelector } from "./ModelSelector";
import { PanelLeft } from "lucide-react";

export function ChatHeader() {
  const { sidebarOpen, toggleSidebar, conversations, activeConversationId } =
    useChatStore();

  const activeConvo = conversations.find(
    (c) => c._id === activeConversationId
  );

  return (
    <header className="flex items-center gap-3 px-4 py-3 border-b border-[var(--color-neutral-200)] bg-[var(--color-chat-header-bg)] backdrop-blur-sm shrink-0">
      {!sidebarOpen && (
        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--color-chat-sidebar-hover)] text-[var(--color-text-secondary)] transition-colors"
        >
          <PanelLeft className="w-5 h-5" />
        </button>
      )}
      <h2 className="text-sm font-semibold text-[var(--color-text-primary)] truncate flex-1">
        {activeConvo?.title || "New conversation"}
      </h2>
      <ModelSelector />
    </header>
  );
}
