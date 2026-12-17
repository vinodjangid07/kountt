import { NextResponse } from "next/server";
import { ACTIVE_ORG_COOKIE, requireOrgMember } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { organizationId?: string };
    const orgId = String(body.organizationId ?? "").trim();

    if (!orgId) {
      return NextResponse.json(
        { ok: false, error: "organizationId is required." },
        { status: 400 }
      );
    }

    const { memberships } = await requireOrgMember("/dashboard");
    const target = memberships.find((m) => m.organization.id === orgId);

    if (!target) {
      return NextResponse.json(
        { ok: false, error: "Organization access denied." },
        { status: 403 }
      );
    }

    const response = NextResponse.json({
      ok: true,
      organizationId: target.organization.id,
      role: target.role,
    });

    response.cookies.set(ACTIVE_ORG_COOKIE, target.organization.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to switch organization." },
      { status: 500 }
    );
  }
}
