"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  PanelLeftClose,
  PanelLeft,
  Plus,
  LogOut,
  Sun,
  Moon,
  KeyRound,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useChatStore } from "@/stores/chatStore";
import { useThemeStore } from "@/stores/themeStore";
import { ConversationList } from "./ConversationList";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const router = useRouter();
  const {
    sidebarOpen,
    toggleSidebar,
    selectedModel,
    addConversation,
    setActiveConversation,
    setSidebarOpen,
    clearApiKeys,
  } = useChatStore();
  const { theme, toggleTheme } = useThemeStore();
  const [userName, setUserName] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.name) setUserName(data.name);
      })
      .catch(() => {});
  }, []);

  const handleNewChat = async () => {
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: selectedModel }),
      });
      if (res.ok) {
        const convo = await res.json();
        addConversation(convo);
        setActiveConversation(convo._id);
        // Close sidebar on mobile
        if (window.innerWidth < 768) setSidebarOpen(false);
      }
    } catch {
      toast.error("Failed to create conversation");
    }
  };

  const handleResetApiKeys = () => {
    clearApiKeys();
    toast.success("API keys cleared. You'll be prompted to re-enter them.");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Toggle button when sidebar is closed (desktop) */}
      {!sidebarOpen && (
        <button
          onClick={toggleSidebar}
          className="hidden md:flex fixed left-3 top-3 z-30 items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--color-chat-sidebar-hover)] text-[var(--color-text-secondary)] transition-colors"
        >
          <PanelLeft className="w-5 h-5" />
        </button>
      )}

      {/* Mobile toggle button */}
      {!sidebarOpen && (
        <button
          onClick={toggleSidebar}
          className="md:hidden fixed left-3 top-3 z-30 flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--color-chat-sidebar-hover)] text-[var(--color-text-secondary)] transition-colors"
        >
          <PanelLeft className="w-5 h-5" />
        </button>
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: sidebarOpen ? 280 : 0,
          opacity: sidebarOpen ? 1 : 0,
        }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className={cn(
          "h-full bg-[var(--color-chat-sidebar-bg)] border-r border-[var(--color-neutral-200)] flex flex-col overflow-hidden z-50",
          "fixed md:relative",
          !sidebarOpen && "pointer-events-none md:pointer-events-auto"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 shrink-0">
          <button
            onClick={toggleSidebar}
            className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--color-chat-sidebar-hover)] text-[var(--color-text-secondary)] transition-colors"
          >
            <PanelLeftClose className="w-5 h-5" />
          </button>
          <button
            onClick={handleNewChat}
            className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--color-chat-sidebar-hover)] text-[var(--color-text-secondary)] transition-colors"
            title="New chat"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="px-3 mb-2 shrink-0">
          <button
            onClick={handleNewChat}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-chat-sidebar-hover)] transition-colors border border-[var(--color-neutral-200)]"
          >
            <Plus className="w-4 h-4" />
            New chat
          </button>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto hide-scrollbar px-2">
          <ConversationList />
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[var(--color-neutral-200)] shrink-0">
          {userName && (
            <div className="flex items-center gap-2 px-2 pb-3">
              <div className="w-7 h-7 rounded-full bg-gradient-to-b from-[#2a8ca3] to-[#1a5d73] flex items-center justify-center text-white text-xs font-semibold shrink-0">
                {userName.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-[var(--color-text-primary)] truncate">
                {userName}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                onClick={toggleTheme}
                className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--color-chat-sidebar-hover)] text-[var(--color-text-secondary)] transition-colors"
                title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              >
                {theme === "light" ? (
                  <Moon className="w-4 h-4" />
                ) : (
                  <Sun className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={handleResetApiKeys}
                className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--color-chat-sidebar-hover)] text-[var(--color-text-secondary)] transition-colors"
                title="Reset API Keys"
              >
                <KeyRound className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--color-chat-sidebar-hover)] text-[var(--color-text-secondary)] transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
