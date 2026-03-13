import { NextRequest, NextResponse } from "next/server";
import { getSessionFromCookie } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Conversation } from "@/lib/models/conversation";
import { Message } from "@/lib/models/message";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookie();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();

  // Verify conversation belongs to user
  const conversation = await Conversation.findOne({
    _id: id,
    userId: session.userId,
  });

  if (!conversation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const messages = await Message.find({ conversationId: id })
    .sort({ createdAt: 1 })
    .lean();

  return NextResponse.json(messages);
}
