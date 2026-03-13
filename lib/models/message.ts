import mongoose, { Schema } from "mongoose";

export interface IMessage {
  conversationId: mongoose.Types.ObjectId;
  role: "user" | "assistant";
  content: string;
  model?: string;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  conversationId: {
    type: Schema.Types.ObjectId,
    required: true,
    index: true,
    ref: "Conversation",
  },
  role: { type: String, required: true, enum: ["user", "assistant"] },
  content: { type: String, required: true },
  model: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export const Message =
  mongoose.models.Message ||
  mongoose.model<IMessage>("Message", MessageSchema);
