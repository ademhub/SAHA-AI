import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SettingsApp from "@/components/settings/SettingsApp";

export default async function SettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  return <SettingsApp user={{ id: user.id, email: user.email ?? "" }} />;
}