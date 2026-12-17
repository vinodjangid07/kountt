"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { QrCodeImage } from "@/components/qr-code-image";
import { CopyLinkButton } from "@/components/copy-link-button";
import { SectionCard } from "@/components/ui/card";
import type { CustomQuestion } from "@/types/database";

export interface PublicEventData {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  event_date: string;
  venue: string;
  is_paid: boolean;
  price: number;
  upi_id: string | null;
  require_screenshot: boolean;
  require_approval: boolean;
  capacity: number;
  qr_checkin_enabled: boolean;
  custom_questions: CustomQuestion[];
  status: "draft" | "published" | "closed";
  organization: {
    name: string;
    contact_email: string;
  };
  spots_taken: number;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
        }
      ) => string;
    };
  }
}

export function RegistrationForm({ event }: { event: PublicEventData }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [utr, setUtr] = useState("");
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const turnstileRef = useRef<HTMLDivElement>(null);
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!turnstileSiteKey || !turnstileRef.current) return;

    const existingScript = document.querySelector(
      'script[src*="challenges.cloudflare.com/turnstile"]'
    );

    const renderWidget = () => {
      if (window.turnstile && turnstileRef.current && turnstileRef.current.childElementCount === 0) {
        window.turnstile.render(turnstileRef.current, {
          sitekey: turnstileSiteKey,
          callback: (token) => setTurnstileToken(token),
          "expired-callback": () => setTurnstileToken(null),
        });
      }
    };

    if (existingScript) {
      renderWidget();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = renderWidget;
    document.head.appendChild(script);
  }, [turnstileSiteKey]);

  const upiUri =
    event.is_paid && event.upi_id
      ? `upi://pay?pa=${encodeURIComponent(event.upi_id)}&pn=${encodeURIComponent(
          event.organization.name
        )}&am=${encodeURIComponent(String(event.price))}&cu=INR&tn=${encodeURIComponent(
          event.title
        )}`
      : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (event.is_paid) {
      const cleanUtr = utr.trim();
      if (!/^[0-9]{12}$/.test(cleanUtr)) {
        setError("Please enter a valid 12-digit UPI UTR number.");
        setLoading(false);
        return;
      }
      if (event.require_screenshot && !screenshot) {
        setError("Please upload your payment screenshot.");
        setLoading(false);
        return;
      }
    }

    if (turnstileSiteKey && !turnstileToken) {
      setError("Please complete the verification challenge.");
      setLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append("eventId", event.id);
    formData.append("name", name.trim());
    formData.append("email", email.trim());
    formData.append("phone", phone.trim());
    formData.append("answers", JSON.stringify(answers));
    if (event.is_paid) {
      formData.append("utr", utr.trim());
    }
    if (screenshot) {
      formData.append("screenshot", screenshot);
    }
    if (turnstileToken) {
      formData.append("turnstileToken", turnstileToken);
    }

    const res = await fetch("/api/register", {
      method: "POST",
      body: formData,
    });

    const data = (await res.json()) as {
      ok?: boolean;
      status_token?: string;
      error?: string;
    };

    if (!res.ok || !data.ok || !data.status_token) {
      setError(data.error ?? "Unable to submit registration.");
      setLoading(false);
      return;
    }

    router.push(`/e/${event.slug}/status/${data.status_token}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <SectionCard title="Attendee Details">
        <div className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="field-label">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="field-label">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@college.edu"
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="field-label">
              Phone / WhatsApp Number
            </label>
            <input
              id="reg-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="input-field"
            />
          </div>

          {(event.custom_questions ?? []).map((q) => (
            <div key={q.id}>
              <label className="field-label">
                {q.label}
                {!q.required && <span className="ml-1 text-ink-muted">(Optional)</span>}
              </label>

              {q.type === "select" ? (
                <select
                  required={q.required}
                  value={answers[q.label] ?? ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [q.label]: e.target.value }))
                  }
                  className="input-field"
                >
                  <option value="">Select an option</option>
                  {(q.options ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required={q.required}
                  value={answers[q.label] ?? ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [q.label]: e.target.value }))
                  }
                  className="input-field"
                />
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      {event.is_paid && upiUri && (
        <SectionCard
          title="UPI Payment"
          action={
            <span className="rounded-full bg-brand px-3 py-1 text-xs font-medium text-white">
              ₹{event.price}
            </span>
          }
        >
          <div className="flex flex-col items-center gap-4 rounded-lg border border-hairline bg-canvas p-5">
            <QrCodeImage value={upiUri} alt="UPI Payment QR Code" size={180} />

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-lg border border-hairline bg-surface px-3 py-1.5 font-mono text-xs text-ink">
                {event.upi_id}
              </span>
              <CopyLinkButton path={event.upi_id ?? ""} label="Copy UPI ID" />
            </div>

            <a
              href={upiUri}
              className="btn-primary rounded-lg px-4 py-2 text-xs font-medium sm:hidden"
            >
              Pay ₹{event.price} in UPI App
            </a>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="reg-utr" className="field-label">
                12-Digit UTR / Reference Number
              </label>
              <input
                id="reg-utr"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{12}"
                maxLength={12}
                required
                value={utr}
                onChange={(e) => setUtr(e.target.value.replace(/\D/g, "").slice(0, 12))}
                placeholder="412345678901"
                className="input-field font-mono"
              />
            </div>

            <div>
              <label htmlFor="reg-screenshot" className="field-label">
                Payment Screenshot{" "}
                {event.require_screenshot ? "(Required)" : "(Optional)"}
              </label>
              <label
                htmlFor="reg-screenshot"
                className="flex cursor-pointer items-center justify-center rounded-lg border border-hairline bg-canvas px-4 py-3 text-xs font-medium text-ink-secondary transition hover:bg-surface-subtle"
              >
                <span>{screenshot ? screenshot.name : "Choose JPG, PNG, or WebP (max 5 MB)"}</span>
                <input
                  id="reg-screenshot"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic"
                  onChange={(e) => setScreenshot(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </SectionCard>
      )}

      {turnstileSiteKey && <div ref={turnstileRef} className="flex justify-center" />}

      {error && (
        <div
          className="rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger"
          role="alert"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full rounded-lg px-5 py-2.5 text-sm font-medium"
      >
        {loading
          ? "Submitting..."
          : event.is_paid
            ? `Submit Registration (₹${event.price})`
            : "Complete Registration"}
      </button>
    </form>
  );
}
