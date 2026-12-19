export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000";

export const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL ||
  "ws://localhost:8000/ws/events";

export type Severity =
  | "CRITICAL"
  | "HIGH"
  | "MEDIUM"
  | "LOW"
  | "INFO";

export type EventStatus =
  | "OPEN"
  | "INVESTIGATING"
  | "RESOLVED"
  | "FALSE_POSITIVE";

export interface SecurityEvent {
  id: number;
  event_type: string;
  source_ip: string;
  destination_ip: string;
  severity: Severity;
  source: string;
  message: string;
  status: EventStatus;
  timestamp: string;
  analyst_notes: string | null;
  updated_at: string | null;
}

export interface DashboardStats {
  total_events: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
  open_events: number;
  investigating: number;
  resolved: number;
  false_positive: number;
}

export interface AnalyticsData {
  timeline: {
    hour: string;
    timestamp: string;
    events: number;
  }[];

  severity_distribution: {
    name: string;
    value: number;
  }[];

  event_types: {
    name: string;
    value: number;
  }[];

  top_sources: {
    ip: string;
    count: number;
  }[];
}

export interface HealthData {
  backend: string;
  database: string;
  status: string;
  database_latency_ms: number;
  uptime_seconds: number;
  websocket_clients: number;
  total_events: number | null;
  timestamp: string;
}

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      cache: "no-store",
      signal:
        options?.signal ??
        AbortSignal.timeout(10000),
    }
  );

  if (!response.ok) {

    throw new Error(
      `API error: ${response.status}`
    );
  }

  return response.json();
}

export function getEvents(
  params: Record<string, string> = {}
) {

  const query = new URLSearchParams({
    limit: "100",
    ...params,
  });

  return request<SecurityEvent[]>(
    `/api/events?${query}`
  );
}

export function getEvent(id: number) {

  return request<SecurityEvent>(
    `/api/events/${id}`
  );
}

export function getStats() {

  return request<DashboardStats>(
    "/api/stats"
  );
}

export function getAnalytics() {

  return request<AnalyticsData>(
    "/api/analytics"
  );
}

export function getHealth() {

  return request<HealthData>(
    "/api/health"
  );
}

export function getThreats() {

  return request<SecurityEvent[]>(
    "/api/threats"
  );
}

export function updateEvent(
  id: number,
  status: EventStatus,
  analyst_notes: string
) {

  return request<SecurityEvent>(
    `/api/events/${id}`,
    {
      method: "PATCH",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        status,
        analyst_notes,
      }),
    }
  );
}