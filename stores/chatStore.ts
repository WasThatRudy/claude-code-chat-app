"use client";

import { create } from "zustand";
import type { Conversation, Message, ModelId, ApiKeys } from "@/types";

const API_KEYS_STORAGE_KEY = "claude-chat-api-keys";

function loadApiKeys(): ApiKeys | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(API_KEYS_STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    if (parsed.baseUrl && parsed.authToken) return parsed;
    return null;
  } catch {
    return null;
  }
}

function saveApiKeys(keys: ApiKeys | null) {
  if (typeof window === "undefined") return;
  if (keys) {
    localStorage.setItem(API_KEYS_STORAGE_KEY, JSON.stringify(keys));
  } else {
    localStorage.removeItem(API_KEYS_STORAGE_KEY);
  }
}

interface ChatStore {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Message[];
  isStreaming: boolean;
  streamingContent: string;
  selectedModel: ModelId;
  sidebarOpen: boolean;
  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  apiKeys: ApiKeys | null;

  setConversations: (convos: Conversation[]) => void;
  addConversation: (convo: Conversation) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  removeConversation: (id: string) => void;
  setActiveConversation: (id: string | null) => void;
  setMessages: (msgs: Message[]) => void;
  addMessage: (msg: Message) => void;
  setStreaming: (streaming: boolean) => void;
  appendStreamingContent: (chunk: string) => void;
  resetStreamingContent: () => void;
  setSelectedModel: (model: ModelId) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setLoadingConversations: (loading: boolean) => void;
  setLoadingMessages: (loading: boolean) => void;
  setApiKeys: (keys: ApiKeys) => void;
  clearApiKeys: () => void;
  initApiKeys: () => void;
}

export const useChatStore = create<ChatStore>()((set) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  isStreaming: false,
  streamingContent: "",
  selectedModel: "claude-sonnet-4-6",
  sidebarOpen: true,
  isLoadingConversations: false,
  isLoadingMessages: false,
  apiKeys: null,

  setConversations: (conversations) => set({ conversations }),
  addConversation: (convo) =>
    set((state) => ({ conversations: [convo, ...state.conversations] })),
  updateConversation: (id, updates) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c._id === id ? { ...c, ...updates } : c
      ),
    })),
  removeConversation: (id) =>
    set((state) => ({
      conversations: state.conversations.filter((c) => c._id !== id),
      activeConversationId:
        state.activeConversationId === id ? null : state.activeConversationId,
      messages: state.activeConversationId === id ? [] : state.messages,
    })),
  setActiveConversation: (id) => set({ activeConversationId: id, messages: [] }),
  setMessages: (messages) => set({ messages }),
  addMessage: (msg) =>
    set((state) => ({ messages: [...state.messages, msg] })),
  setStreaming: (isStreaming) => set({ isStreaming }),
  appendStreamingContent: (chunk) =>
    set((state) => ({ streamingContent: state.streamingContent + chunk })),
  resetStreamingContent: () => set({ streamingContent: "" }),
  setSelectedModel: (selectedModel) => set({ selectedModel }),
  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setLoadingConversations: (isLoadingConversations) =>
    set({ isLoadingConversations }),
  setLoadingMessages: (isLoadingMessages) => set({ isLoadingMessages }),
  setApiKeys: (keys) => {
    saveApiKeys(keys);
    set({ apiKeys: keys });
  },
  clearApiKeys: () => {
    saveApiKeys(null);
    set({ apiKeys: null });
  },
  initApiKeys: () => {
    const keys = loadApiKeys();
    set({ apiKeys: keys });
  },
}));
