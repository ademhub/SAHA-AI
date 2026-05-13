import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("user_settings")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!data) {
    const { data: created } = await supabase
      .from("user_settings")
      .insert({ user_id: user.id })
      .select()
      .single();
    return Response.json({ settings: created });
  }

  return Response.json({ settings: data });
}

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { tone, length, address } = body;

  const { data, error } = await supabase
    .from("user_settings")
    .upsert({
      user_id: user.id,
      tone, length, address,
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" })
    .select()
    .single();

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ settings: data });
}

export async function DELETE(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action");

  if (action === "memory") {
    await supabase.from("memories").delete().eq("user_id", user.id);
    return Response.json({ ok: true });
  }
  if (action === "conversations") {
    await supabase.from("conversations").delete().eq("user_id", user.id);
    return Response.json({ ok: true });
  }

  if (action === "account") {
    await supabase.from("memories").delete().eq("user_id", user.id);
    await supabase.from("conversations").delete().eq("user_id", user.id);
    
    await supabase.from("user_stats").delete().eq("user_id", user.id);
    await supabase.from("user_settings").delete().eq("user_id", user.id);
    await supabase.auth.signOut();
    return Response.json({ ok: true });
  }

  return Response.json({ error: "unknown action" }, { status: 400 });
}