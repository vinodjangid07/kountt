import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { KounttLogo } from "@/components/kountt-logo";
import { OnboardingForm } from "@/components/onboarding-form";
import { AuthCardSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Workspace Setup",
  robots: {
    index: false,
    follow: false,
  },
};

async function OnboardingContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/onboarding");
  }

  const { data: memberships } = await supabase
    .from("members")
    .select("id")
    .eq("user_id", user.id)
    .limit(1);

  if (memberships && memberships.length > 0) {
    redirect("/dashboard");
  }

  return (
    <div className="surface-card w-full max-w-md p-8">
      <KounttLogo size="lg" />
      <p className="mt-6 text-xs font-medium text-ink-muted">Workspace Setup</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
        Set up your club
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
        Create an organization to host events, or open an invite link from an organizer to join as
        a volunteer.
      </p>
      <div className="mt-6">
        <OnboardingForm defaultEmail={user.email ?? ""} />
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <Suspense fallback={<AuthCardSkeleton />}>
        <OnboardingContent />
      </Suspense>
    </main>
  );
}
