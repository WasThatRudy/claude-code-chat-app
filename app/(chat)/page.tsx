"use client";

import { useEffect } from "react";
import { useChatStore } from "@/stores/chatStore";
import { WelcomeScreen } from "@/components/chat/WelcomeScreen";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { ChatInput } from "@/components/chat/ChatInput";
import { ChatHeader } from "@/components/chat/ChatHeader";

export default function ChatPage() {
  const {
    activeConversationId,
    setMessages,
    setLoadingMessages,
  } = useChatStore();

  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      return;
    }

    async function loadMessages() {
      setLoadingMessages(true);
      try {
        const res = await fetch(
          `/api/conversations/${activeConversationId}/messages`
        );
        if (res.ok) {
          const data = await res.json();
          setMessages(data);
        }
      } catch {
        // silently fail
      } finally {
        setLoadingMessages(false);
      }
    }
    loadMessages();
  }, [activeConversationId, setMessages, setLoadingMessages]);

  if (!activeConversationId) {
    return <WelcomeScreen />;
  }

  return (
    <div className="flex flex-col h-full">
      <ChatHeader />
      <ChatMessages />
      <ChatInput />
    </div>
  );
}
