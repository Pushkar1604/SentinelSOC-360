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

export interface SecurityEvent {
  id: number;
  event_type: string;
  source_ip: string;
  destination_ip: string;
  severity: Severity;
  source: string;
  message: string;
  status: string;
  timestamp: string;
}

export interface DashboardStats {
  total_events: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
  open_events: number;
}

async function request<T>(
  endpoint: string
): Promise<T> {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status}`
    );
  }

  return response.json();
}

export function getEvents() {
  return request<SecurityEvent[]>(
    "/api/events?limit=100"
  );
}

export function getStats() {
  return request<DashboardStats>(
    "/api/stats"
  );
}