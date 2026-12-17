"use client";

import { useQuery } from "@tanstack/react-query";
import type {
  EventRecord,
  MemberRole,
  RegistrationRecord,
  RegistrationStatus,
} from "@/types/database";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export const queryKeys = {
  events: ["dashboard", "events"] as const,
  team: ["dashboard", "team"] as const,
  eventDetail: (id: string) => ["event", id, "detail"] as const,
  eventOverview: (id: string) => ["event", id, "overview"] as const,
  eventRegistrations: (id: string) => ["event", id, "registrations"] as const,
  eventArrivals: (id: string) => ["event", id, "arrivals"] as const,
};

export interface DashboardEventsPayload {
  role: MemberRole;
  events: EventRecord[];
  countsByEvent: Record<string, { pending: number; approved: number }>;
  totalApproved: number;
  totalPending: number;
}

export function useEventsQuery() {
  return useQuery({
    queryKey: queryKeys.events,
    queryFn: () => fetchJson<DashboardEventsPayload>("/api/dashboard/events"),
  });
}

export interface TeamPayload {
  currentUserId: string;
  members: Array<{
    id: string;
    user_id: string;
    role: MemberRole;
    created_at: string;
    name: string | null;
    email: string | null;
  }>;
  invites: Array<{
    id: string;
    role: MemberRole;
    token: string;
    accepted_at: string | null;
    accepted_by_name?: string | null;
    accepted_by_email?: string | null;
    expires_at: string;
    created_at: string;
  }>;
}

export function useTeamQuery() {
  return useQuery({
    queryKey: queryKeys.team,
    queryFn: () => fetchJson<TeamPayload>("/api/dashboard/team"),
  });
}

export interface EventOverviewPayload {
  event: EventRecord;
  counts: { pending: number; approved: number; rejected: number };
  totalCount: number;
  checkedInCount: number;
  recentRegs: Array<{
    id: string;
    name: string;
    email: string;
    status: RegistrationStatus;
    utr: string | null;
    created_at: string;
  }>;
}

export function useEventOverviewQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.eventOverview(id),
    queryFn: () =>
      fetchJson<EventOverviewPayload>(`/api/events/${id}/overview`),
  });
}

export function useEventDetailQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.eventDetail(id),
    queryFn: () =>
      fetchJson<{ event: EventRecord }>(`/api/events/${id}`),
  });
}

export interface RegistrationsPayload {
  event: Pick<EventRecord, "id" | "title" | "is_paid" | "price">;
  registrations: RegistrationRecord[];
}

export function useRegistrationsQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.eventRegistrations(id),
    queryFn: () =>
      fetchJson<RegistrationsPayload>(`/api/events/${id}/registrations`),
  });
}

export interface ArrivalsPayload {
  event: {
    id: string;
    title: string;
    qr_checkin_enabled: boolean;
  };
  attendees: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
  }>;
  checkIns: Array<{
    id: string;
    registration_id: string;
    scanned_at: string;
  }>;
}

export function useArrivalsQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.eventArrivals(id),
    queryFn: () =>
      fetchJson<ArrivalsPayload>(`/api/events/${id}/arrivals`),
  });
}
