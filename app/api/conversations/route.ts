import { NextRequest, NextResponse } from "next/server";
import { getSessionFromCookie } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Conversation } from "@/lib/models/conversation";

export async function GET() {
  const session = await getSessionFromCookie();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const conversations = await Conversation.find({ userId: session.userId })
    .sort({ updatedAt: -1 })
    .lean();

  return NextResponse.json(conversations);
}

export async function POST(request: NextRequest) {
  const session = await getSessionFromCookie();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  await connectDB();

  const conversation = await Conversation.create({
    userId: session.userId,
    title: body.title || "New conversation",
    model: body.model || "claude-sonnet-4-6",
  });

  return NextResponse.json(conversation.toJSON());
}
