import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listMemories, deleteMemory, addForgetPattern } from "@/lib/supabase/db";

export const runtime = "nodejs";

async function getUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function GET() {
  const user = await getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const memories = await listMemories(user.id);
  return Response.json({ memories });
}

export async function DELETE(req: NextRequest) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const pattern = searchParams.get("pattern");

  if (id) {
    await deleteMemory(user.id, id);
    return Response.json({ ok: true });
  }
  if (pattern) {
    await addForgetPattern(user.id, pattern);
    return Response.json({ ok: true });
  }
  return Response.json({ error: "id or pattern required" }, { status: 400 });
}
