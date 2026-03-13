export type Theme = "light" | "dark";

export type ModelId =
  | "claude-opus-4-6"
  | "claude-sonnet-4-6"
  | "claude-haiku-4-5";

export interface ModelOption {
  id: ModelId;
  name: string;
  description: string;
}

export const MODELS: ModelOption[] = [
  {
    id: "claude-sonnet-4-6",
    name: "Claude Sonnet 4.6",
    description: "Best balance of speed and quality",
  },
  {
    id: "claude-opus-4-6",
    name: "Claude Opus 4.6",
    description: "Most capable and thorough",
  },
  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    description: "Fastest responses",
  },
];

export interface Conversation {
  _id: string;
  userId: string;
  title: string;
  model: ModelId;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  _id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  model?: ModelId;
  createdAt: string;
}

export interface ApiKeys {
  baseUrl: string;
  authToken: string;
}
