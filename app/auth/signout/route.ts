import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAppOrigin } from "@/lib/site";

export async function POST(request: Request) {
  const supabase = await createClient();
  await supabase.auth.signOut();

  const origin = getAppOrigin(request);
  return NextResponse.redirect(`${origin}/login`, { status: 303 });
}
