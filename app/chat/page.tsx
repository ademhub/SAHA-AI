import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { listConversations } from "@/lib/supabase/db";
import ChatApp from "@/components/chat/ChatApp";

export default async function ChatPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const conversations = await listConversations(user.id);

  return (
    <ChatApp
      user={{ id: user.id, email: user.email ?? "", name: user.user_metadata?.full_name ?? null }}
      initialConversations={conversations}
    />
  );
}
