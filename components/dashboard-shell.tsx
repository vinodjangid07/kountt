"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ForwardRefExoticComponent,
  type RefAttributes,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronsUpDown, Menu, X } from "lucide-react";
import { KOUNTT_EASE } from "@/components/motion/primitives";
import { type IconHandle, useIconHover } from "@animateicons/react";
import {
  CalendarDaysIcon,
  CheckCheckIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  RadioIcon,
  ScanQrCodeIcon,
  SettingsIcon,
  TicketIcon,
  UsersIcon,
} from "@animateicons/react/lucide";
import { KounttLogo } from "@/components/kountt-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import type { MemberRole } from "@/types/database";

export interface SidebarEventItem {
  id: string;
  title: string;
  slug: string;
  qr_checkin_enabled: boolean;
}

export interface DashboardContextValue {
  organizationId: string;
  organizationName: string;
  role: MemberRole;
  userId: string;
  userName: string;
  userEmail: string;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboardContext(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboardContext must be used inside DashboardShell");
  }
  return ctx;
}

type AnimatedLucideIcon = ForwardRefExoticComponent<
  { size?: number; className?: string } & RefAttributes<IconHandle>
>;

function SidebarNavLink({
  href,
  active,
  parentActive = false,
  onClick,
  icon: Icon,
  label,
}: {
  href: string;
  active: boolean;
  parentActive?: boolean;
  onClick: () => void;
  icon: AnimatedLucideIcon;
  label: string;
}) {
  const { ref, triggerProps } = useIconHover();

  return (
    <Link
      href={href}
      onClick={onClick}
      {...triggerProps}
      className={`group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition ${
        active
          ? "bg-brand-soft font-medium text-brand"
          : parentActive
            ? "font-medium text-ink hover:bg-canvas"
            : "text-ink-secondary hover:bg-canvas hover:text-ink"
      }`}
    >
      <Icon
        ref={ref}
        size={16}
        className={`shrink-0 transition-colors ${
          active
            ? "text-brand"
            : parentActive
              ? "text-ink"
              : "text-ink-muted group-hover:text-ink"
        }`}
      />
      <span className="truncate">{label}</span>
    </Link>
  );
}

function SignOutIconButton() {
  const { ref, triggerProps } = useIconHover();

  return (
    <button
      type="submit"
      aria-label="Sign out"
      title="Sign out"
      {...triggerProps}
      className="group inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-muted transition hover:bg-surface-subtle hover:text-ink"
    >
      <LogOutIcon ref={ref} size={14} />
    </button>
  );
}

export function DashboardShell({
  organizationId,
  organizationName,
  organizations,
  role,
  userId,
  userName,
  userEmail,
  events,
  children,
}: {
  organizationId: string;
  organizationName: string;
  organizations?: Array<{ id: string; name: string; role: MemberRole }>;
  role: MemberRole;
  userId: string;
  userName: string;
  userEmail: string;
  events: SidebarEventItem[];
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            gcTime: 10 * 60_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const [switchingOrg, setSwitchingOrg] = useState(false);

  const orgList =
    organizations && organizations.length > 0
      ? organizations
      : [{ id: organizationId, name: organizationName, role }];

  async function handleSwitchOrg(targetOrgId: string) {
    setOrgMenuOpen(false);
    if (targetOrgId === organizationId || switchingOrg) return;
    setSwitchingOrg(true);
    try {
      const res = await fetch("/api/org/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId: targetOrgId }),
      });
      if (res.ok) {
        queryClient.clear();
        setMobileOpen(false);
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setSwitchingOrg(false);
    }
  }

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const eventMatch = pathname.match(/^\/dashboard\/events\/([^/]+)/);
  const activeEventId =
    eventMatch && eventMatch[1] !== "new" ? eventMatch[1] : null;
  const activeEvent = activeEventId
    ? events.find((e) => e.id === activeEventId) ?? null
    : null;

  const userInitial = (userName.trim().charAt(0) || "U").toUpperCase();
  const orgInitial = (organizationName.trim().charAt(0) || "K").toUpperCase();

  let pageCrumb = "Events";
  if (pathname === "/dashboard/team") pageCrumb = "Team & Volunteers";
  else if (pathname === "/dashboard/events/new") pageCrumb = "New Event";
  else if (activeEvent) {
    if (pathname.endsWith("/registrations")) pageCrumb = `${activeEvent.title} / Approvals`;
    else if (pathname.endsWith("/arrivals")) pageCrumb = `${activeEvent.title} / Live Arrivals`;
    else if (pathname.endsWith("/scan")) pageCrumb = `${activeEvent.title} / Gate Scanner`;
    else if (pathname.endsWith("/edit")) pageCrumb = `${activeEvent.title} / Settings`;
    else pageCrumb = activeEvent.title;
  }

  const closeMobile = () => setMobileOpen(false);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface">
      {/* logo */}
      <div className="flex h-14 shrink-0 items-center border-b border-hairline px-5">
        <KounttLogo size="md" href="/dashboard" onClick={closeMobile} />
      </div>

      {/* nav */}
      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <div className="relative">
          {orgList.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() => setOrgMenuOpen((prev) => !prev)}
                disabled={switchingOrg}
                className="flex w-full items-center justify-between gap-2 rounded-lg bg-surface-subtle/75 px-2 py-2 text-left transition hover:bg-surface-subtle"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand text-[11px] font-semibold text-white">
                    {orgInitial}
                  </span>
                  <span className="truncate text-[13px] font-medium text-ink">
                    {organizationName}
                  </span>
                </div>
                <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
              </button>

              {orgMenuOpen && (
                <div className="absolute right-0 left-0 z-30 mt-1.5 rounded-lg border border-hairline bg-surface p-1">
                  {orgList.map((org) => {
                    const isCurrent = org.id === organizationId;
                    return (
                      <button
                        key={org.id}
                        type="button"
                        onClick={() => void handleSwitchOrg(org.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition ${
                          isCurrent
                            ? "bg-brand-soft font-medium text-brand"
                            : "text-ink-secondary hover:bg-canvas hover:text-ink"
                        }`}
                      >
                        <span className="truncate">{org.name}</span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          <span className="text-[11px] capitalize text-ink-muted">
                            {org.role}
                          </span>
                          {isCurrent && <Check className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-surface-subtle/75 px-2 py-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand text-[11px] font-semibold text-white">
                  {orgInitial}
                </span>
                <span className="truncate text-[13px] font-medium text-ink">
                  {organizationName}
                </span>
              </div>
              <span className="shrink-0 text-[11px] font-medium capitalize text-ink-muted">
                {role}
              </span>
            </div>
          )}
        </div>

        <nav className="space-y-0.5">
          <p className="px-2 pb-1 text-xs font-medium text-ink-muted">
            Club
          </p>
          <SidebarNavLink
            href="/dashboard"
            active={pathname === "/dashboard"}
            onClick={closeMobile}
            icon={CalendarDaysIcon}
            label="Events"
          />
          {role === "organizer" && (
            <SidebarNavLink
              href="/dashboard/team"
              active={pathname === "/dashboard/team"}
              onClick={closeMobile}
              icon={UsersIcon}
              label="Team & Volunteers"
            />
          )}
        </nav>

        {events.length > 0 && (
          <nav className="space-y-0.5 border-t border-surface-subtle pt-4">
            <p className="px-2 pb-1 text-xs font-medium text-ink-muted">
              Club Events
            </p>
            {events.map((ev) => {
              const isSelected = activeEvent?.id === ev.id;
              const defaultHref =
                role === "organizer"
                  ? `/dashboard/events/${ev.id}`
                  : `/dashboard/events/${ev.id}/arrivals`;

              return (
                <div key={ev.id} className="space-y-0.5">
                  <SidebarNavLink
                    href={defaultHref}
                    active={false}
                    parentActive={isSelected}
                    onClick={closeMobile}
                    icon={TicketIcon}
                    label={ev.title}
                  />

                  {isSelected && (
                    <div className="ml-[15px] space-y-0.5 border-l border-hairline pl-2.5">
                      {role === "organizer" && (
                        <>
                          <SidebarNavLink
                            href={`/dashboard/events/${ev.id}`}
                            active={pathname === `/dashboard/events/${ev.id}`}
                            onClick={closeMobile}
                            icon={LayoutDashboardIcon}
                            label="Overview"
                          />
                          <SidebarNavLink
                            href={`/dashboard/events/${ev.id}/registrations`}
                            active={
                              pathname === `/dashboard/events/${ev.id}/registrations`
                            }
                            onClick={closeMobile}
                            icon={CheckCheckIcon}
                            label="Approvals"
                          />
                        </>
                      )}
                      <SidebarNavLink
                        href={`/dashboard/events/${ev.id}/arrivals`}
                        active={pathname === `/dashboard/events/${ev.id}/arrivals`}
                        onClick={closeMobile}
                        icon={RadioIcon}
                        label="Live Arrivals"
                      />
                      {ev.qr_checkin_enabled && (
                        <SidebarNavLink
                          href={`/dashboard/events/${ev.id}/scan`}
                          active={pathname === `/dashboard/events/${ev.id}/scan`}
                          onClick={closeMobile}
                          icon={ScanQrCodeIcon}
                          label="Gate Scanner"
                        />
                      )}
                      {role === "organizer" && (
                        <SidebarNavLink
                          href={`/dashboard/events/${ev.id}/edit`}
                          active={pathname === `/dashboard/events/${ev.id}/edit`}
                          onClick={closeMobile}
                          icon={SettingsIcon}
                          label="Settings"
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        )}
      </div>

      {/* user */}
      <div className="shrink-0 border-t border-surface-subtle px-3 py-3">
        <div className="flex items-center justify-between gap-2 rounded-lg bg-surface-subtle/60 px-2 py-1.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand">
              {userInitial}
            </div>
            <p className="truncate text-[13px] font-medium text-ink" title={userEmail}>
              {userName}
            </p>
          </div>
          <form action="/auth/signout" method="post">
            <SignOutIconButton />
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <QueryClientProvider client={queryClient}>
      <DashboardContext.Provider
        value={{
          organizationId,
          organizationName,
          role,
          userId,
          userName,
          userEmail,
        }}
      >
        <div className="min-h-screen bg-canvas text-ink lg:flex">
          {/* desktop sidebar */}
          <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-hairline lg:bg-surface">
            {sidebarContent}
          </aside>

          {/* mobile topbar */}
          <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-hairline bg-surface px-4 lg:hidden">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="rounded-lg border border-hairline p-1.5 text-ink"
              >
                <Menu className="h-4 w-4" />
              </button>
              <KounttLogo size="sm" href="/dashboard" />
            </div>
            <div className="flex items-center gap-2">
              <span className="max-w-[140px] truncate text-xs font-medium text-ink-secondary">
                {organizationName}
              </span>
              <ThemeToggle />
            </div>
          </div>

          {/* mobile drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <div className="lg:hidden">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  onClick={() => setMobileOpen(false)}
                  className="fixed inset-0 z-40 bg-ink/40"
                />
                <motion.aside
                  aria-label="Mobile navigation"
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ duration: 0.28, ease: KOUNTT_EASE }}
                  className="fixed inset-y-0 left-0 z-50 w-72 border-r border-hairline bg-surface"
                >
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation"
                    className="absolute top-3.5 right-3 z-10 rounded-lg p-1.5 text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  {sidebarContent}
                </motion.aside>
              </div>
            )}
          </AnimatePresence>

          {/* main */}
          <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
            <header className="hidden h-14 items-center justify-between border-b border-hairline bg-surface px-8 lg:flex">
              <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
                <span>{organizationName}</span>
                <span className="text-hairline-hover">/</span>
                <span className="font-medium text-ink">{pageCrumb}</span>
              </div>
              <div className="flex items-center gap-3">
                {activeEvent && (
                  <Link
                    href={`/e/${activeEvent.slug}`}
                    target="_blank"
                    className="text-xs font-medium text-ink-secondary transition hover:text-ink"
                  >
                    Public page ↗
                  </Link>
                )}
                <ThemeToggle />
              </div>
            </header>

            <main className="w-full flex-1 px-5 py-7 sm:px-8 lg:px-8">
              {children}
            </main>
          </div>
        </div>
      </DashboardContext.Provider>
    </QueryClientProvider>
  );
}
