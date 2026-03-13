import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getSessionFromCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await getSessionFromCookie();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { baseUrl, authToken } = await request.json();

    if (!baseUrl || !authToken) {
      return NextResponse.json(
        { error: "Base URL and API Key are required" },
        { status: 400 }
      );
    }

    const testClient = new Anthropic({
      apiKey: authToken,
      baseURL: baseUrl.replace(/\/$/, ""),
    });

    await testClient.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1,
      messages: [{ role: "user", content: "hi" }],
    });

    return NextResponse.json({ valid: true });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        { error: "Invalid API credentials. Please check your Base URL and API Key." },
        { status: 401 }
      );
    }
    if (err instanceof Anthropic.InternalServerError) {
      return NextResponse.json(
        { error: "API server error. Please try again later." },
        { status: 502 }
      );
    }
    return NextResponse.json(
      { error: "Failed to connect. Please check your Base URL." },
      { status: 500 }
    );
  }
}
