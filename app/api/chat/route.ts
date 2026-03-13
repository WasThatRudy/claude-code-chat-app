import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getSessionFromCookie } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Conversation } from "@/lib/models/conversation";
import { Message } from "@/lib/models/message";

export const maxDuration = 300;

export async function POST(request: NextRequest) {
  const session = await getSessionFromCookie();
  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { conversationId, message, model, baseUrl, authToken } = await request.json();

  if (!conversationId || !message) {
    return new Response(JSON.stringify({ error: "Missing required fields" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!baseUrl || !authToken) {
    return new Response(JSON.stringify({ error: "API keys are required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  await connectDB();

  // Verify conversation belongs to user
  const conversation = await Conversation.findOne({
    _id: conversationId,
    userId: session.userId,
  });

  if (!conversation) {
    return new Response(JSON.stringify({ error: "Conversation not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Save user message
  const userMessage = await Message.create({
    conversationId,
    role: "user",
    content: message,
    model,
  });

  // Get conversation history
  const history = await Message.find({ conversationId })
    .sort({ createdAt: 1 })
    .lean();

  const anthropicMessages = history.map((msg) => ({
    role: msg.role as "user" | "assistant",
    content: msg.content,
  }));

  // Create Anthropic client with user's credentials from request body
  const anthropic = new Anthropic({
    apiKey: authToken,
    baseURL: baseUrl.replace(/\/$/, ""),
  });

  const selectedModel = model || conversation.model || "claude-sonnet-4-6";

  // Check if this is the first message (for auto-titling)
  const isFirstMessage = history.length === 1; // Only the user message we just saved

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let fullResponse = "";

      try {
        const messageStream = anthropic.messages.stream({
          model: selectedModel,
          max_tokens: 8192,
          messages: anthropicMessages,
        });

        for await (const event of messageStream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            fullResponse += event.delta.text;
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ text: event.delta.text })}\n\n`
              )
            );
          }
        }

        // Save assistant message
        await Message.create({
          conversationId,
          role: "assistant",
          content: fullResponse,
          model: selectedModel,
        });

        // Update conversation timestamp
        await Conversation.updateOne(
          { _id: conversationId },
          { updatedAt: new Date(), model: selectedModel }
        );

        // Auto-generate title if first message
        if (isFirstMessage && fullResponse) {
          try {
            const titleResponse = await anthropic.messages.create({
              model: "claude-haiku-4-5-20251001",
              max_tokens: 30,
              messages: [
                {
                  role: "user",
                  content: `Generate a very short title (4-6 words max, no quotes) for a conversation that starts with this message: "${message.slice(0, 200)}"`,
                },
              ],
            });

            const title =
              titleResponse.content[0].type === "text"
                ? titleResponse.content[0].text.trim()
                : "New conversation";

            await Conversation.updateOne(
              { _id: conversationId },
              { title }
            );

            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ title })}\n\n`
              )
            );
          } catch {
            // Title generation is best-effort
          }
        }

        // Send user message ID for client reference
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ userMessageId: userMessage._id })}\n\n`
          )
        );
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (error) {
        const errMsg =
          error instanceof Error ? error.message : "Unknown error";
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ error: errMsg })}\n\n`
          )
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
