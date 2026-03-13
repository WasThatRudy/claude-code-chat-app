import mongoose, { Schema } from "mongoose";

export interface IConversation {
  userId: string;
  title: string;
  model: string;
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema = new Schema<IConversation>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, default: "New conversation" },
    model: { type: String, default: "claude-sonnet-4-6" },
  },
  { timestamps: true }
);

export const Conversation =
  mongoose.models.Conversation ||
  mongoose.model<IConversation>("Conversation", ConversationSchema);
