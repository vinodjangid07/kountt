"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export function OnboardingForm({ defaultEmail }: { defaultEmail: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [contactEmail, setContactEmail] = useState(defaultEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: rpcError } = await supabase.rpc("create_organization_with_owner", {
      p_name: name,
      p_contact_email: contactEmail,
    });

    if (rpcError) {
      setError(rpcError.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="org-name" className="field-label">
          Club or Organization Name
        </label>
        <input
          id="org-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., ACM Student Chapter"
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="field-label">
          Public Contact Email
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          placeholder="club@college.edu"
          className="input-field"
        />
        <p className="mt-1.5 text-xs text-ink-muted">
          Displayed to students if an event reaches capacity.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full rounded-lg px-4 py-2.5 text-sm font-medium"
      >
        {loading ? "Creating organization..." : "Create Organization"}
      </button>
    </form>
  );
}
