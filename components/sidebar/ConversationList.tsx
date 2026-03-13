"use client";

import { useChatStore } from "@/stores/chatStore";
import { ConversationItem } from "./ConversationItem";
import type { Conversation } from "@/types";

function groupByDate(conversations: Conversation[]) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 86400000);
  const lastWeek = new Date(today.getTime() - 7 * 86400000);

  const groups: { label: string; items: Conversation[] }[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "Previous 7 days", items: [] },
    { label: "Older", items: [] },
  ];

  for (const convo of conversations) {
    const date = new Date(convo.updatedAt);
    if (date >= today) {
      groups[0].items.push(convo);
    } else if (date >= yesterday) {
      groups[1].items.push(convo);
    } else if (date >= lastWeek) {
      groups[2].items.push(convo);
    } else {
      groups[3].items.push(convo);
    }
  }

  return groups.filter((g) => g.items.length > 0);
}

export function ConversationList() {
  const { conversations, isLoadingConversations } = useChatStore();

  if (isLoadingConversations) {
    return (
      <div className="space-y-2 p-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-10 rounded-lg bg-[var(--color-neutral-100)] animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="px-3 py-8 text-center text-sm text-[var(--color-text-secondary)]">
        No conversations yet
      </div>
    );
  }

  const groups = groupByDate(conversations);

  return (
    <div className="space-y-4 py-2">
      {groups.map((group) => (
        <div key={group.label}>
          <div className="px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
            {group.label}
          </div>
          <div className="space-y-0.5">
            {group.items.map((convo) => (
              <ConversationItem key={convo._id} conversation={convo} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
