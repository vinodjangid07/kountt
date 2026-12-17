export type MemberRole = "organizer" | "volunteer";
export type EventStatus = "draft" | "published" | "closed";
export type RegistrationStatus = "pending" | "approved" | "rejected";

export interface CustomQuestion {
  id: string;
  label: string;
  type: "text" | "select";
  required: boolean;
  options?: string[];
}

export interface Organization {
  id: string;
  name: string;
  contact_email: string;
  created_by: string;
  created_at: string;
}

export interface Member {
  id: string;
  user_id: string;
  organization_id: string;
  role: MemberRole;
  created_at: string;
}

export interface EventRecord {
  id: string;
  organization_id: string;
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
  status: EventStatus;
  created_at: string;
}

export interface RegistrationRecord {
  id: string;
  event_id: string;
  name: string;
  email: string;
  phone: string;
  answers: Record<string, string>;
  status: RegistrationStatus;
  utr: string | null;
  screenshot_path: string | null;
  rejection_reason: string | null;
  status_token: string;
  ticket_token: string | null;
  created_at: string;
  updated_at: string;
}
