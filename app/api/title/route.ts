import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { conversationId, firstMessage } = await req.json();
  if (!conversationId || !firstMessage) {
    return Response.json({ error: "missing params" }, { status: 400 });
  }

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 20,
      system: "Génère un titre très court (3-5 mots max) pour cette conversation. Pas de guillemets, pas de ponctuation. Juste le titre.",
      messages: [{ role: "user", content: firstMessage }],
    });

    const title = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.type === "text" ? b.text : "")
      .join("")
      .trim()
      .slice(0, 50);

    await supabase
      .from("conversations")
      .update({ title })
      .eq("id", conversationId)
      .eq("user_id", user.id);

    return Response.json({ title });
  } catch {
    return Response.json({ error: "failed" }, { status: 500 });
  }
}
