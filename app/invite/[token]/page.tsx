import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { KounttLogo } from "@/components/kountt-logo";
import { AuthCardSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Club Invitation",
  robots: {
    index: false,
    follow: false,
  },
};

async function InviteContent({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/invite/${token}`)}`);
  }

  const { data, error } = await supabase.rpc("accept_organization_invite", {
    p_token: token,
  });

  if (error || !data?.ok) {
    const message = error?.message ?? data?.error ?? "Unable to accept invite.";
    return (
      <div className="surface-card w-full max-w-md p-8">
        <KounttLogo size="lg" />
        <p className="mt-6 text-xs font-medium text-ink-muted">Invitation</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-ink">
          Invite Unavailable
        </h1>
        <p className="mt-2 text-sm text-danger">{message}</p>
        <Link
          href="/dashboard"
          className="btn-primary mt-6 inline-block rounded-lg px-4 py-2 text-sm font-medium"
        >
          Go to Dashboard
        </Link>
      </div>
    );
  }

  redirect("/dashboard");
}

export default function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <Suspense fallback={<AuthCardSkeleton />}>
        <InviteContent params={params} />
      </Suspense>
    </main>
  );
}
