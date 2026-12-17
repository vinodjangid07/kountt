import { createClient } from "@supabase/supabase-js";
import type { PublicEventData } from "@/components/registration-form";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export async function getPublicEventBySlug(
  slug: string
): Promise<PublicEventData | null> {
  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data } = await supabase.rpc("get_public_event_by_slug", {
    p_slug: slug,
  });

  return (data as PublicEventData | null) ?? null;
}
