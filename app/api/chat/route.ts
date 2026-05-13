import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { incrementMessages, addMoodScore } from "@/lib/supabase/db";
import {
  createConversation,
  getConversation,
  getMessages,
  addMessage,
  getRecentMemories,
  storeMemory,
} from "@/lib/supabase/db";
import { extractMemories } from "@/lib/memory";
import { SYSTEM_PROMPT } from "@/lib/prompt";

export const runtime = "nodejs";
const HISTORY_WINDOW = 20;

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const body = await req.json();
  const { message, conversationId } = body as {
    message: string;
    conversationId?: string;
  };

  if (!message?.trim()) {
    return new Response(JSON.stringify({ error: "message required" }), { status: 400 });
  }

  let conv = conversationId ? await getConversation(user.id, conversationId) : null;
  if (!conv) conv = await createConversation(user.id);

  const userMsg = await addMessage(conv.id, "user", message);

  const [allMessages, memories] = await Promise.all([
    getMessages(conv.id),
    getRecentMemories(user.id, 6),
  ]);

  const recentHistory = allMessages.slice(-HISTORY_WINDOW);

  let system = SYSTEM_PROMPT;
  if (memories.length > 0) {
    system += "\n\n---\nMÉMOIRES PERTINENTES :\n" +
      memories.map((m) => `- ${m}`).join("\n");
  }

  const modelMessages = recentHistory.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const convId = conv.id;
  const userId = user.id;
  const userMsgId = userMsg.id;

  // Use TransformStream for reliable SSE streaming
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();

  async function write(data: object) {
    await writer.write(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
  }

  // Start streaming in background
  (async () => {
    try {
      await write({ type: "conv_id", id: convId });

      let fullText = "";

      const response = await anthropic.messages.create({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1024,
        system,
        messages: modelMessages,
        stream: true,
      });

      for await (const chunk of response) {
        if (
          chunk.type === "content_block_delta" &&
          chunk.delta.type === "text_delta"
        ) {
          const text = chunk.delta.text;
          fullText += text;
          await write({ type: "delta", text });
        }
      }

      await write({ type: "done" });

      // Persist
      if (fullText) await addMessage(convId, "assistant", fullText);
      // Update stats
      try {
  await incrementMessages(userId);
  const moodScore = detectMood(message);
  if (moodScore !== null) await addMoodScore(userId, moodScore);
  console.log("STATS UPDATED — messages + mood:", moodScore);
} catch (err) {
  console.error("STATS ERROR:", err);
}
      // Extract memories
      try {
        const extracted = await extractMemories(message);
        await Promise.all(
          extracted.map((content) => storeMemory(userId, content, userMsgId))
        );
      } catch { /* ignore */ }

    } catch (err) {
      console.error("[chat] error:", err);
      await write({
        type: "error",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    } finally {
      await writer.close();
    }
  })();

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
function detectMood(text: string): number | null {
  const positive = ["bien", "super", "heureux", "content", "génial", "top", "excellent", "motivé", "joie", "bonheur", "fier", "excité"];
  const negative = ["mal", "triste", "anxieux", "stressé", "fatigue", "déprimé", "inquiet", "difficile", "dur", "épuisé", "seul"];
  
  const lower = text.toLowerCase();
  let score = 5;
  
  positive.forEach(w => { if (lower.includes(w)) score += 1; });
  negative.forEach(w => { if (lower.includes(w)) score -= 1; });
  
  return Math.min(10, Math.max(1, score));
}