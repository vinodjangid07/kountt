type BadgeVariant = "neutral" | "brand" | "success" | "warning" | "danger";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-surface-subtle text-ink-secondary",
  brand: "bg-brand-soft text-brand",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

const STATUS_VARIANT_MAP: Record<string, BadgeVariant> = {
  published: "success",
  approved: "success",
  accepted: "success",
  valid: "success",
  arrived: "success",
  pending: "warning",
  active: "warning",
  rejected: "danger",
  closed: "danger",
  expired: "danger",
  draft: "neutral",
  organizer: "brand",
  volunteer: "neutral",
};

export function Badge({
  children,
  variant = "neutral",
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${VARIANT_CLASSES[variant]}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const variant = STATUS_VARIANT_MAP[status.toLowerCase()] ?? "neutral";
  return (
    <Badge variant={variant}>
      <span className="capitalize">{status}</span>
    </Badge>
  );
}
