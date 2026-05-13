import { createClient } from "./server";

// ─── Conversations ────────────────────────────────────────────

export async function createConversation(userId: string, title?: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_id: userId, title: title ?? null })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function listConversations(userId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("id, title, created_at, updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getConversation(userId: string, conversationId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("id", conversationId)
    .eq("user_id", userId)
    .single();
  if (error) return null;
  return data;
}

export async function deleteConversation(userId: string, conversationId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from("conversations")
    .delete()
    .eq("id", conversationId)
    .eq("user_id", userId);
  if (error) throw error;
}

// ─── Messages ────────────────────────────────────────────────

export async function getMessages(conversationId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("id, role, content, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function addMessage(
  conversationId: string,
  role: "user" | "assistant",
  content: string
) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, role, content })
    .select()
    .single();
  if (error) throw error;

  // Update conversation timestamp
  await supabase
    .from("conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", conversationId);

  return data;
}

// ─── Memories ────────────────────────────────────────────────

export async function listMemories(userId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("memories")
    .select("id, content, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data ?? [];
}

export async function storeMemory(
  userId: string,
  content: string,
  sourceMessageId?: string
) {
  const supabase = createClient();

  // Check against forget list
  const { data: forgetRows } = await supabase
    .from("forget_list")
    .select("pattern")
    .eq("user_id", userId);

  const forbidden = (forgetRows ?? []).map((r) => r.pattern.toLowerCase());
  if (forbidden.some((p) => content.toLowerCase().includes(p))) return;

  const { error } = await supabase.from("memories").insert({
    user_id: userId,
    content,
    source_message_id: sourceMessageId ?? null,
  });
  if (error) throw error;
}

export async function deleteMemory(userId: string, memoryId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from("memories")
    .delete()
    .eq("id", memoryId)
    .eq("user_id", userId);
  if (error) throw error;
}

export async function addForgetPattern(userId: string, pattern: string) {
  const supabase = createClient();

  // Insert pattern
  await supabase.from("forget_list").insert({ user_id: userId, pattern });

  // Delete matching existing memories
  const { data: memories } = await supabase
    .from("memories")
    .select("id, content")
    .eq("user_id", userId);

  const toDelete = (memories ?? [])
    .filter((m) => m.content.toLowerCase().includes(pattern.toLowerCase()))
    .map((m) => m.id);

  if (toDelete.length > 0) {
    await supabase.from("memories").delete().in("id", toDelete);
  }
}

export async function getRecentMemories(userId: string, limit = 8) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("memories")
    .select("content")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return (data ?? []).map((m) => m.content);
}
// ─── Stats ────────────────────────────────────────────────────

export async function getOrCreateStats(userId: string) {
  const supabase = createClient();
  
  const { data: existing } = await supabase
    .from("user_stats")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (existing) return existing;

  const { data, error } = await supabase
    .from("user_stats")
    .insert({ user_id: userId })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateStreak(userId: string) {
  const supabase = createClient();
  const stats = await getOrCreateStats(userId);
  
  const today = new Date().toISOString().split("T")[0];
  const lastActive = stats.last_active_date;

  if (lastActive === today) return stats;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  const newStreak = lastActive === yesterdayStr ? stats.streak + 1 : 1;
  const longestStreak = Math.max(newStreak, stats.longest_streak);

  const { data, error } = await supabase
    .from("user_stats")
    .update({
      streak: newStreak,
      longest_streak: longestStreak,
      last_active_date: today,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function incrementMessages(userId: string) {
  const supabase = createClient();
  const stats = await getOrCreateStats(userId);

  const { data, error } = await supabase
    .from("user_stats")
    .update({
      total_messages: stats.total_messages + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function addMoodScore(userId: string, score: number) {
  const supabase = createClient();
  const stats = await getOrCreateStats(userId);

  const scores = Array.isArray(stats.mood_scores) ? stats.mood_scores : [];
  const newScores = [...scores.slice(-29), { score, date: new Date().toISOString().split("T")[0] }];

  const { data, error } = await supabase
    .from("user_stats")
    .update({
      mood_scores: newScores,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
