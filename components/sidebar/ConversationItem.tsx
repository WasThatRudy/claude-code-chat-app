"use client";

import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { MoreHorizontal, Pencil, Trash2, Check, X } from "lucide-react";
import { useChatStore } from "@/stores/chatStore";
import { cn } from "@/lib/utils";
import type { Conversation } from "@/types";

interface ConversationItemProps {
  conversation: Conversation;
}

export function ConversationItem({ conversation }: ConversationItemProps) {
  const {
    activeConversationId,
    setActiveConversation,
    updateConversation,
    removeConversation,
    setSidebarOpen,
  } = useChatStore();

  const [showMenu, setShowMenu] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(conversation.title);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isActive = activeConversationId === conversation._id;

  useEffect(() => {
    if (isRenaming && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isRenaming]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    }
    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showMenu]);

  const handleClick = () => {
    if (!isRenaming) {
      setActiveConversation(conversation._id);
      if (window.innerWidth < 768) setSidebarOpen(false);
    }
  };

  const handleRename = async () => {
    if (!renameValue.trim()) return;
    try {
      await fetch(`/api/conversations/${conversation._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: renameValue.trim() }),
      });
      updateConversation(conversation._id, { title: renameValue.trim() });
    } catch {
      toast.error("Failed to rename");
    }
    setIsRenaming(false);
  };

  const handleDelete = async () => {
    try {
      await fetch(`/api/conversations/${conversation._id}`, {
        method: "DELETE",
      });
      removeConversation(conversation._id);
    } catch {
      toast.error("Failed to delete");
    }
    setShowMenu(false);
  };

  return (
    <div className="relative group">
      <button
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors",
          isActive
            ? "bg-[var(--color-chat-sidebar-active)] text-[var(--color-text-primary)] font-medium"
            : "text-[var(--color-text-secondary)] hover:bg-[var(--color-chat-sidebar-hover)]"
        )}
      >
        {isRenaming ? (
          <div className="flex items-center gap-1 w-full" onClick={(e) => e.stopPropagation()}>
            <input
              ref={inputRef}
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRename();
                if (e.key === "Escape") setIsRenaming(false);
              }}
              className="flex-1 bg-transparent border-b border-[var(--color-primary-400)] outline-none text-sm py-0.5"
            />
            <button onClick={handleRename} className="p-0.5 hover:text-[var(--color-primary-500)]">
              <Check className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setIsRenaming(false)} className="p-0.5 hover:text-[var(--color-semantic-error)]">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <span className="truncate flex-1">{conversation.title}</span>
        )}
      </button>

      {/* Menu trigger */}
      {!isRenaming && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className={cn(
            "absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded-md transition-opacity",
            "opacity-0 group-hover:opacity-100 hover:bg-[var(--color-neutral-200)]",
            showMenu && "opacity-100"
          )}
        >
          <MoreHorizontal className="w-4 h-4 text-[var(--color-text-secondary)]" />
        </button>
      )}

      {/* Dropdown menu */}
      {showMenu && (
        <div
          ref={menuRef}
          className="absolute right-0 top-full mt-1 w-36 bg-[var(--color-neutral-0)] border border-[var(--color-neutral-200)] rounded-lg shadow-lg z-50 py-1"
        >
          <button
            onClick={() => {
              setIsRenaming(true);
              setRenameValue(conversation.title);
              setShowMenu(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-neutral-100)] transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            Rename
          </button>
          <button
            onClick={handleDelete}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-semantic-error)] hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
