"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { createClient } from "@/utils/supabase/client";
import { KOUNTT_EASE } from "@/components/motion/primitives";
import { queryKeys } from "@/lib/queries";
import { Badge } from "@/components/ui/badge";
import { SectionCard } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import type { CustomQuestion, EventRecord, EventStatus } from "@/types/database";

function serializeSnapshot(v: {
  title: string;
  slug: string;
  description: string;
  eventDate: string;
  venue: string;
  capacity: string;
  status: EventStatus;
  isPaid: boolean;
  price: string;
  upiId: string;
  requireScreenshot: boolean;
  requireApproval: boolean;
  qrCheckinEnabled: boolean;
  questions: CustomQuestion[];
}): string {
  return JSON.stringify({
    title: v.title,
    slug: v.slug,
    description: v.description,
    eventDate: v.eventDate,
    venue: v.venue,
    capacity: v.capacity,
    status: v.status,
    isPaid: v.isPaid,
    price: v.isPaid ? v.price : "",
    upiId: v.isPaid ? v.upiId : "",
    requireScreenshot: v.isPaid ? v.requireScreenshot : false,
    requireApproval: v.isPaid ? true : v.requireApproval,
    qrCheckinEnabled: v.qrCheckinEnabled,
    questions: v.questions.map((q) => ({
      id: q.id,
      label: q.label,
      type: q.type,
      required: q.required,
      options: q.type === "select" ? (q.options ?? []) : [],
    })),
  });
}

function toLocalInputValue(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 6);
  return base ? `${base}-${suffix}` : `event-${suffix}`;
}

export function EventForm({
  organizationId,
  initialEvent,
}: {
  organizationId: string;
  initialEvent?: EventRecord;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEditing = Boolean(initialEvent);

  const [title, setTitle] = useState(initialEvent?.title ?? "");
  const [slug, setSlug] = useState(initialEvent?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [description, setDescription] = useState(initialEvent?.description ?? "");
  const [eventDate, setEventDate] = useState(
    toLocalInputValue(initialEvent?.event_date)
  );
  const [venue, setVenue] = useState(initialEvent?.venue ?? "");
  const [capacity, setCapacity] = useState(String(initialEvent?.capacity ?? 100));
  const [status, setStatus] = useState<EventStatus>(
    initialEvent?.status ?? "published"
  );

  const [isPaid, setIsPaid] = useState(initialEvent?.is_paid ?? false);
  const [price, setPrice] = useState(String(initialEvent?.price ?? 100));
  const [upiId, setUpiId] = useState(initialEvent?.upi_id ?? "");
  const [requireScreenshot, setRequireScreenshot] = useState(
    initialEvent?.require_screenshot ?? false
  );
  const [requireApproval, setRequireApproval] = useState(
    initialEvent?.require_approval ?? false
  );
  const [qrCheckinEnabled, setQrCheckinEnabled] = useState(
    initialEvent?.qr_checkin_enabled ?? true
  );

  const [questions, setQuestions] = useState<CustomQuestion[]>(
    initialEvent?.custom_questions ?? []
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initialSnapshot = useMemo(() => {
    if (!initialEvent) return "";
    return serializeSnapshot({
      title: initialEvent.title ?? "",
      slug: initialEvent.slug ?? "",
      description: initialEvent.description ?? "",
      eventDate: toLocalInputValue(initialEvent.event_date),
      venue: initialEvent.venue ?? "",
      capacity: String(initialEvent.capacity ?? 100),
      status: initialEvent.status ?? "published",
      isPaid: initialEvent.is_paid ?? false,
      price: String(initialEvent.price ?? 100),
      upiId: initialEvent.upi_id ?? "",
      requireScreenshot: initialEvent.require_screenshot ?? false,
      requireApproval: initialEvent.require_approval ?? false,
      qrCheckinEnabled: initialEvent.qr_checkin_enabled ?? true,
      questions: initialEvent.custom_questions ?? [],
    });
  }, [initialEvent]);

  const currentSnapshot = useMemo(
    () =>
      isEditing
        ? serializeSnapshot({
            title,
            slug,
            description,
            eventDate,
            venue,
            capacity,
            status,
            isPaid,
            price,
            upiId,
            requireScreenshot,
            requireApproval,
            qrCheckinEnabled,
            questions,
          })
        : "",
    [
      isEditing,
      title,
      slug,
      description,
      eventDate,
      venue,
      capacity,
      status,
      isPaid,
      price,
      upiId,
      requireScreenshot,
      requireApproval,
      qrCheckinEnabled,
      questions,
    ]
  );

  const isDirty = isEditing && currentSnapshot !== initialSnapshot;

  function resetToInitial() {
    if (!initialEvent) return;
    setTitle(initialEvent.title ?? "");
    setSlug(initialEvent.slug ?? "");
    setSlugTouched(true);
    setDescription(initialEvent.description ?? "");
    setEventDate(toLocalInputValue(initialEvent.event_date));
    setVenue(initialEvent.venue ?? "");
    setCapacity(String(initialEvent.capacity ?? 100));
    setStatus(initialEvent.status ?? "published");
    setIsPaid(initialEvent.is_paid ?? false);
    setPrice(String(initialEvent.price ?? 100));
    setUpiId(initialEvent.upi_id ?? "");
    setRequireScreenshot(initialEvent.require_screenshot ?? false);
    setRequireApproval(initialEvent.require_approval ?? false);
    setQrCheckinEnabled(initialEvent.qr_checkin_enabled ?? true);
    setQuestions(initialEvent.custom_questions ?? []);
    setError(null);
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugTouched) {
      setSlug(generateSlug(val));
    }
  }

  function handlePaidToggle(nextPaid: boolean) {
    setIsPaid(nextPaid);
    if (nextPaid) {
      setRequireApproval(true);
    }
  }

  function addQuestion() {
    setQuestions((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        label: "",
        type: "text",
        required: true,
        options: [],
      },
    ]);
  }

  function updateQuestion(id: string, patch: Partial<CustomQuestion>) {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
    );
  }

  function removeQuestion(id: string) {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const cleanSlug = slug.trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(cleanSlug)) {
      setError("Slug can only contain lowercase letters, numbers, and hyphens.");
      setLoading(false);
      return;
    }

    const parsedCapacity = Number.parseInt(capacity, 10);
    if (!Number.isFinite(parsedCapacity) || parsedCapacity < 1) {
      setError("Capacity must be at least 1.");
      setLoading(false);
      return;
    }

    const parsedPrice = isPaid ? Number.parseInt(price, 10) : 0;
    if (isPaid && (!Number.isFinite(parsedPrice) || parsedPrice < 1)) {
      setError("Ticket price must be at least ₹1 for paid events.");
      setLoading(false);
      return;
    }

    if (isPaid && !upiId.trim()) {
      setError("UPI ID is required for paid events.");
      setLoading(false);
      return;
    }

    const cleanedQuestions = questions
      .map((q) => ({
        ...q,
        label: q.label.trim(),
        options:
          q.type === "select"
            ? (q.options ?? []).map((o) => o.trim()).filter(Boolean)
            : undefined,
      }))
      .filter((q) => q.label.length > 0);

    for (const q of cleanedQuestions) {
      if (q.type === "select" && (!q.options || q.options.length === 0)) {
        setError(`Dropdown question "${q.label}" needs at least one option.`);
        setLoading(false);
        return;
      }
    }

    const payload = {
      organization_id: organizationId,
      title: title.trim(),
      slug: cleanSlug,
      description: description.trim() || null,
      event_date: new Date(eventDate).toISOString(),
      venue: venue.trim(),
      capacity: parsedCapacity,
      status,
      is_paid: isPaid,
      price: parsedPrice,
      upi_id: isPaid ? upiId.trim() : null,
      require_screenshot: isPaid ? requireScreenshot : false,
      require_approval: isPaid ? true : requireApproval,
      qr_checkin_enabled: qrCheckinEnabled,
      custom_questions: cleanedQuestions,
    };

    const supabase = createClient();

    if (isEditing && initialEvent) {
      const { error: updateError } = await supabase
        .from("events")
        .update(payload)
        .eq("id", initialEvent.id);

      if (updateError) {
        setError(
          updateError.code === "23505"
            ? "That URL slug is already taken. Please choose another."
            : updateError.message
        );
        setLoading(false);
        return;
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.events }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.eventDetail(initialEvent.id),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.eventOverview(initialEvent.id),
        }),
      ]);

      router.push(`/dashboard/events/${initialEvent.id}`);
      router.refresh();
      return;
    }

    const { data: created, error: insertError } = await supabase
      .from("events")
      .insert(payload)
      .select("id")
      .single();

    if (insertError) {
      setError(
        insertError.code === "23505"
          ? "That URL slug is already taken. Please choose another."
          : insertError.message
      );
      setLoading(false);
      return;
    }

    await queryClient.invalidateQueries({ queryKey: queryKeys.events });
    router.push(`/dashboard/events/${created.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Primary Column: Event Details & Custom Questions */}
        <div className="space-y-6 lg:col-span-7">
          <SectionCard title="Event Details">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="title" className="field-label">
                  Event Title
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g., Campus Hackathon 2026"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="slug" className="field-label">
                  Shareable Link Slug
                </label>
                <div className="flex items-stretch overflow-hidden rounded-lg border border-hairline bg-surface focus-within:border-brand">
                  <span className="flex shrink-0 items-center whitespace-nowrap border-r border-hairline bg-canvas px-3 font-mono text-xs text-ink-secondary select-none">
                    /e/
                  </span>
                  <input
                    id="slug"
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value.toLowerCase());
                    }}
                    placeholder="campus-hackathon-2026"
                    className="min-w-0 flex-1 bg-surface px-3 py-2 font-mono text-sm text-ink outline-none placeholder:text-ink-muted"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="event-date" className="field-label">
                  Date &amp; Time
                </label>
                <input
                  id="event-date"
                  type="datetime-local"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="venue" className="field-label">
                  Venue
                </label>
                <input
                  id="venue"
                  type="text"
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="Main Auditorium, Block B"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="capacity" className="field-label">
                  Capacity Limit
                </label>
                <input
                  id="capacity"
                  type="number"
                  min={1}
                  required
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="input-field tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="status" className="field-label">
                  Visibility Status
                </label>
                <select
                  id="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as EventStatus)}
                  className="input-field"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className="field-label">
                  Description (Optional)
                </label>
                <textarea
                  id="description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional details shown on the registration page"
                  className="input-field"
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Custom Questions"
            action={
              <button
                type="button"
                onClick={addQuestion}
                className="btn-secondary h-7 rounded-lg px-2.5 text-xs font-medium"
              >
                + Add Question
              </button>
            }
          >
            {questions.length === 0 ? (
              <p className="text-[13px] text-ink-muted">
                Name, email &amp; phone are always collected.
              </p>
            ) : (
              <div className="divide-y divide-surface-subtle">
                {questions.map((q, index) => (
                  <div
                    key={q.id}
                    className="grid gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5">
                      <label className="field-label">Question {index + 1}</label>
                      <input
                        type="text"
                        value={q.label}
                        onChange={(e) => updateQuestion(q.id, { label: e.target.value })}
                        placeholder="e.g., College Name"
                        className="input-field"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label className="field-label">Type</label>
                      <select
                        value={q.type}
                        onChange={(e) =>
                          updateQuestion(q.id, {
                            type: e.target.value as "text" | "select",
                          })
                        }
                        className="input-field"
                      >
                        <option value="text">Short text</option>
                        <option value="select">Dropdown</option>
                      </select>
                    </div>

                    <div className="flex items-end justify-between gap-2 pb-1 sm:col-span-3">
                      <label className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
                        <Toggle
                          checked={q.required}
                          onChange={(checked) => updateQuestion(q.id, { required: checked })}
                          label={`Question ${index + 1} required`}
                        />
                        Required
                      </label>
                      <button
                        type="button"
                        onClick={() => removeQuestion(q.id)}
                        className="rounded-lg px-2 py-1 text-xs font-medium text-danger hover:bg-danger-soft"
                      >
                        Remove
                      </button>
                    </div>

                    {q.type === "select" && (
                      <div className="sm:col-span-12">
                        <label className="field-label">Options (comma-separated)</label>
                        <input
                          type="text"
                          value={(q.options ?? []).join(", ")}
                          onChange={(e) =>
                            updateQuestion(q.id, {
                              options: e.target.value.split(","),
                            })
                          }
                          placeholder="1st Year, 2nd Year, 3rd Year, 4th Year"
                          className="input-field"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        {/* Secondary Column: Ticketing & Entry */}
        <div className="lg:col-span-5">
          <SectionCard title="Ticketing & Entry">
            <div className="divide-y divide-surface-subtle">
              <div className="flex items-center justify-between gap-4 pb-4">
                <div>
                  <p className="text-sm font-medium text-ink">Paid Event</p>
                  <p className="text-xs text-ink-muted">UPI &amp; 12-digit UTR</p>
                </div>
                <Toggle checked={isPaid} onChange={handlePaidToggle} label="Paid Event" />
              </div>

              {isPaid && (
                <div className="grid gap-4 py-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="price" className="field-label">
                      Ticket Price (₹)
                    </label>
                    <input
                      id="price"
                      type="number"
                      min={1}
                      required={isPaid}
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="input-field tabular-nums"
                    />
                  </div>

                  <div>
                    <label htmlFor="upi-id" className="field-label">
                      Club UPI ID
                    </label>
                    <input
                      id="upi-id"
                      type="text"
                      required={isPaid}
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="clubname@okicici"
                      className="input-field font-mono"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-1 sm:col-span-2">
                    <div>
                      <p className="text-sm font-medium text-ink">
                        Payment Screenshot
                      </p>
                      <p className="text-xs text-ink-muted">Required alongside UTR</p>
                    </div>
                    <Toggle
                      checked={requireScreenshot}
                      onChange={setRequireScreenshot}
                      label="Require Payment Screenshot"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="text-sm font-medium text-ink">
                    Organizer Approval
                  </p>
                  <p className="text-xs text-ink-muted">
                    {isPaid ? "Mandatory for paid events" : "Manual review before pass"}
                  </p>
                </div>
                {isPaid ? (
                  <Badge variant="brand">Always on</Badge>
                ) : (
                  <Toggle
                    checked={requireApproval}
                    onChange={setRequireApproval}
                    label="Require Organizer Approval"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-4 pt-4">
                <div>
                  <p className="text-sm font-medium text-ink">QR Gate Check-in</p>
                  <p className="text-xs text-ink-muted">Single-use QR pass</p>
                </div>
                <Toggle
                  checked={qrCheckinEnabled}
                  onChange={setQrCheckinEnabled}
                  label="QR Gate Check-in"
                />
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {isEditing ? (
        <AnimatePresence>
          {isDirty && (
            <>
              <div className="h-16" aria-hidden="true" />
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.25, ease: KOUNTT_EASE }}
                className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 lg:pl-64"
              >
                <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-4 rounded-xl border border-hairline-hover bg-surface px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-warning"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium text-ink">
                      Unsaved changes
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={resetToInitial}
                      className="btn-secondary h-8 rounded-lg px-3 text-xs font-medium"
                    >
                      Discard
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary h-8 rounded-lg px-4 text-xs font-medium"
                    >
                      {loading ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      ) : (
        <div className="flex items-center justify-end gap-2.5 border-t border-hairline pt-6">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary h-9 rounded-lg px-4 text-xs font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary h-9 rounded-lg px-5 text-xs font-medium"
          >
            {loading ? "Creating event..." : "Create Event"}
          </button>
        </div>
      )}
    </form>
  );
}
