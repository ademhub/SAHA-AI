import { createClient } from "@/lib/supabase/server";
import { getOrCreateStats, updateStreak } from "@/lib/supabase/db";

export const runtime = "nodejs";

export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const stats = await updateStreak(user.id);
  return Response.json({ stats });
}