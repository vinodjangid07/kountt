export function StatCard({
  label,
  value,
  suffix,
  tone = "default",
}: {
  label: string;
  value: number | string;
  suffix?: string;
  tone?: "default" | "brand" | "success" | "warning" | "muted";
}) {
  const valueColor =
    tone === "brand"
      ? "text-brand"
      : tone === "success"
        ? "text-success"
        : tone === "warning"
          ? "text-warning"
          : tone === "muted"
            ? "text-ink-secondary"
            : "text-ink";

  return (
    <div className="surface-card p-4 sm:p-5">
      <p className="text-[13px] font-normal text-ink-secondary">{label}</p>
      <p className={`tabular-nums mt-1.5 text-2xl font-semibold tracking-tight ${valueColor}`}>
        {value}
        {suffix && (
          <span className="ml-1 text-sm font-normal text-ink-muted">{suffix}</span>
        )}
      </p>
    </div>
  );
}

export function SectionCard({
  title,
  action,
  className = "",
  children,
}: {
  title?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`surface-card p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {title && (
            <h2 className="text-base font-semibold tracking-tight text-ink">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
