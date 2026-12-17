export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-surface-subtle ${className}`}
    />
  );
}

export function WorkspaceShellSkeleton() {
  return (
    <div className="min-h-screen bg-canvas lg:flex">
      {/* desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-hairline lg:bg-surface">
        <div className="flex h-14 items-center border-b border-hairline px-5">
          <Skeleton className="h-5 w-16" />
        </div>
        <div className="flex-1 space-y-5 px-3 py-4">
          <Skeleton className="h-9 w-full rounded-lg" />
          <div className="space-y-1.5 px-2">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-8 w-full rounded-lg" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>
          <div className="space-y-1.5 border-t border-surface-subtle px-2 pt-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>
        </div>
        <div className="border-t border-surface-subtle px-3 py-3">
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </aside>

      {/* mobile topbar */}
      <div className="flex h-14 items-center justify-between border-b border-hairline bg-surface px-4 lg:hidden">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-5 w-16" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
      </div>

      {/* main */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <div className="hidden h-14 items-center justify-between border-b border-hairline bg-surface px-8 lg:flex">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
        <div className="w-full flex-1 px-5 py-7 sm:px-8 lg:px-8">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-7 w-28" />
              <Skeleton className="h-8 w-24" />
            </div>
            <DashboardSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Dynamic body skeleton for Events page (PageHeader stays visible) */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-[88px] w-full rounded-xl" />
        <Skeleton className="h-[88px] w-full rounded-xl" />
        <Skeleton className="h-[88px] w-full rounded-xl" />
      </div>

      <div className="surface-card divide-y divide-surface-subtle overflow-hidden">
        {[0, 1].map((row) => (
          <div
            key={row}
            className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-12 rounded-full" />
              </div>
              <Skeleton className="h-5 w-52 max-w-full" />
              <Skeleton className="h-4 w-72 max-w-full" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Event Overview skeleton (title & meta are dynamic per event) */
export function EventOverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56 max-w-full sm:w-72" />
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-4 w-44" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-28" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-[88px] w-full rounded-xl" />
        <Skeleton className="h-[88px] w-full rounded-xl" />
        <Skeleton className="h-[88px] w-full rounded-xl" />
        <Skeleton className="h-[88px] w-full rounded-xl" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-8 w-24" />
          </div>
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>

        <div className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-5">
          <Skeleton className="h-5 w-28" />
          <div className="space-y-3">
            <Skeleton className="h-7 w-full" />
            <Skeleton className="h-7 w-full" />
            <Skeleton className="h-7 w-full" />
            <Skeleton className="h-7 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Dynamic body skeleton for Registrations page (PageHeader stays visible) */
export function RegistrationsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-9 w-full sm:w-72" />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Skeleton className="h-8 w-full sm:w-64 lg:w-72" />
          <Skeleton className="h-8 w-full sm:w-28" />
        </div>
      </div>

      <div className="surface-card divide-y divide-surface-subtle overflow-hidden">
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-4 w-56 max-w-full" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Dynamic body skeleton for Live Arrivals page (PageHeader stays visible) */
export function ArrivalsSkeleton() {
  return (
    <div className="space-y-5">
      <div className="surface-card space-y-4 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-8 w-44" />
          </div>
          <div className="space-y-1.5 text-right">
            <Skeleton className="ml-auto h-3.5 w-24" />
            <Skeleton className="ml-auto h-6 w-10" />
          </div>
        </div>
        <Skeleton className="h-1.5 w-full rounded-full" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-9 w-full sm:w-64" />
        <Skeleton className="h-8 w-full sm:w-64" />
      </div>

      <div className="surface-card divide-y divide-surface-subtle overflow-hidden">
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
          >
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3.5 w-48 max-w-full" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Dynamic body skeleton for Gate Scanner page (PageHeader stays visible) */
export function ScannerSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="surface-card p-5 lg:col-span-7">
        <Skeleton className="mx-auto h-64 w-full max-w-md sm:h-72" />
        <Skeleton className="mx-auto mt-3 h-3 w-28" />
      </div>
      <div className="surface-card space-y-2.5 p-5 lg:col-span-5">
        <Skeleton className="h-4 w-36" />
        <div className="flex gap-2">
          <Skeleton className="h-9 flex-1" />
          <Skeleton className="h-9 w-16" />
        </div>
      </div>
    </div>
  );
}

/** Dynamic body skeleton for Team & Volunteers page (PageHeader stays visible) */
export function TeamSkeleton() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <div className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-7">
        <Skeleton className="h-5 w-28" />
        {[0, 1].map((row) => (
          <div
            key={row}
            className="flex flex-col gap-3 border-t border-surface-subtle pt-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3.5 w-48 max-w-full" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-28" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-6 lg:col-span-5">
        <div className="surface-card space-y-4 p-5 sm:p-6">
          <Skeleton className="h-5 w-24" />
          <div className="flex flex-wrap gap-3">
            <Skeleton className="h-9 flex-1 min-w-[140px]" />
            <Skeleton className="h-9 w-32" />
          </div>
        </div>
        <div className="surface-card space-y-3 p-5 sm:p-6">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

/** Dynamic body skeleton for Settings page (PageHeader stays visible) */
export function FormSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="space-y-6 lg:col-span-7">
        <div className="surface-card space-y-4 p-5 sm:p-6">
          <Skeleton className="h-5 w-28" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-24 w-full sm:col-span-2" />
          </div>
        </div>
        <div className="surface-card space-y-3 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-7 w-28" />
          </div>
          <Skeleton className="h-5 w-64 max-w-full" />
        </div>
      </div>

      <div className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-5">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-12 w-full" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

export function PublicEventSkeleton() {
  return (
    <div className="mx-auto w-full max-w-xl flex-1 px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-4 w-28" />
      </div>

      <div className="surface-card p-6 sm:p-7">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="mt-2.5 h-8 w-3/4" />

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-surface-subtle pt-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))}
        </div>
      </div>

      <div className="surface-card mt-6 space-y-5 p-6 sm:p-7">
        <Skeleton className="h-5 w-36" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
        ))}
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function AuthCardSkeleton() {
  return (
    <div className="surface-card w-full max-w-md p-8">
      <Skeleton className="h-5 w-16" />
      <Skeleton className="mt-6 h-3 w-24" />
      <Skeleton className="mt-2 h-7 w-56" />
      <Skeleton className="mt-3 h-10 w-full" />
      <Skeleton className="mt-7 h-11 w-full" />
    </div>
  );
}
