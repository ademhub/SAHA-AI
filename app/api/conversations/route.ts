import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  listConversations,
  getConversation,
  getMessages,
  deleteConversation,
} from "@/lib/supabase/db";

export const runtime = "nodejs";

async function getUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function GET(req: NextRequest) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (id) {
    const conv = await getConversation(user.id, id);
    if (!conv) return Response.json({ error: "not found" }, { status: 404 });
    const messages = await getMessages(id);
    return Response.json({ conversation: conv, messages });
  }

  const conversations = await listConversations(user.id);
  return Response.json({ conversations });
}

export async function DELETE(req: NextRequest) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return Response.json({ error: "id required" }, { status: 400 });

  await deleteConversation(user.id, id);
  return Response.json({ ok: true });
}
