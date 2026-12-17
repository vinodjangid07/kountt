import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { requireOrgMember } from "@/lib/auth";
import type { MemberRole } from "@/types/database";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ memberId: string }> }
) {
  const { memberId } = await params;
  const { user, role, organization } = await requireOrgMember("/dashboard/team");

  if (role !== "organizer") {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as { role?: MemberRole };
  if (body.role !== "organizer" && body.role !== "volunteer") {
    return NextResponse.json({ ok: false, error: "Invalid role" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: target } = await supabase
    .from("members")
    .select("id, user_id, organization_id")
    .eq("id", memberId)
    .eq("organization_id", organization.id)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ ok: false, error: "Member not found" }, { status: 404 });
  }

  if (target.user_id === user.id) {
    return NextResponse.json(
      { ok: false, error: "You cannot change your own role." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Server admin key not configured." },
      { status: 500 }
    );
  }

  const { error } = await admin
    .from("members")
    .update({ role: body.role })
    .eq("id", memberId)
    .eq("organization_id", organization.id);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, role: body.role });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ memberId: string }> }
) {
  const { memberId } = await params;
  const { user, role, organization } = await requireOrgMember("/dashboard/team");

  if (role !== "organizer") {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createClient();
  const { data: target } = await supabase
    .from("members")
    .select("id, user_id, organization_id")
    .eq("id", memberId)
    .eq("organization_id", organization.id)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ ok: false, error: "Member not found" }, { status: 404 });
  }

  if (target.user_id === user.id) {
    return NextResponse.json(
      { ok: false, error: "You cannot remove yourself." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("members")
    .delete()
    .eq("id", memberId)
    .eq("organization_id", organization.id);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
