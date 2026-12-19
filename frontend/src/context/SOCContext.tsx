"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  ReactNode,
} from "react";

import {
  getEvents,
  getStats,
  getAnalytics,
  getHealth,
  getThreats,
  WS_URL,
  SecurityEvent,
  DashboardStats,
  AnalyticsData,
  HealthData,
} from "@/lib/api";

interface SOCContextType {
  events: SecurityEvent[];
  threats: SecurityEvent[];
  stats: DashboardStats;
  analytics: AnalyticsData | null;
  health: HealthData | null;
  connected: boolean;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
}

const initialStats: DashboardStats = {
  total_events: 0,
  critical: 0,
  high: 0,
  medium: 0,
  low: 0,
  info: 0,
  open_events: 0,
  investigating: 0,
  resolved: 0,
  false_positive: 0,
};

const SOCContext =
  createContext<SOCContextType | null>(null);

export function SOCProvider({
  children,
}: {
  children: ReactNode;
}) {

  const [events, setEvents] =
    useState<SecurityEvent[]>([]);

  const [threats, setThreats] =
    useState<SecurityEvent[]>([]);

  const [stats, setStats] =
    useState(initialStats);

  const [analytics, setAnalytics] =
    useState<AnalyticsData | null>(null);

  const [health, setHealth] =
    useState<HealthData | null>(null);

  const [connected, setConnected] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const refreshing = useRef(false);

  const refresh = useCallback(async () => {

    if (refreshing.current) return;

    refreshing.current = true;

    try {

      const healthData = await getHealth();

      setHealth(healthData);

      if (
        healthData.database !== "CONNECTED"
      ) {
        throw new Error(
          "Database connection unavailable"
        );
      }

      const [
        eventData,
        statsData,
        analyticsData,
        threatData,
      ] = await Promise.all([
        getEvents({ limit: "200" }),
        getStats(),
        getAnalytics(),
        getThreats(),
      ]);

      setEvents(eventData);
      setStats(statsData);
      setAnalytics(analyticsData);
      setThreats(threatData);
      setError("");

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Backend connection failed"
      );

    } finally {

      setLoading(false);

      refreshing.current = false;
    }

  }, []);

  useEffect(() => {

    let socket: WebSocket | null = null;

    let stopped = false;

    let reconnectTimer:
      ReturnType<typeof setTimeout>;

    function connect() {

      if (stopped) return;

      socket = new WebSocket(WS_URL);

      socket.onopen = () => {

        if (stopped) return;

        setConnected(true);

        void refresh();
      };

      socket.onmessage = (message) => {

        if (stopped) return;

        try {

          const payload = JSON.parse(
            message.data
          );

          if (
            payload.type === "NEW_EVENT" ||
            payload.type === "EVENT_UPDATED"
          ) {

            const event =
              payload.data as SecurityEvent;

            setEvents((previous) => {

              return [
                event,
                ...previous.filter(
                  (item) =>
                    item.id !== event.id
                ),
              ]
                .sort(
                  (a, b) => b.id - a.id
                )
                .slice(0, 200);
            });

            setThreats((previous) => {

              const remaining =
                previous.filter(
                  (item) =>
                    item.id !== event.id
                );

              const isThreat =
                (
                  event.severity === "CRITICAL" ||
                  event.severity === "HIGH"
                ) &&
                (
                  event.status === "OPEN" ||
                  event.status === "INVESTIGATING"
                );

              return (
                isThreat
                  ? [event, ...remaining]
                  : remaining
              )
                .sort(
                  (a, b) => b.id - a.id
                )
                .slice(0, 100);
            });

          }

        } catch (err) {

          console.error(
            "Invalid WebSocket payload",
            err
          );
        }
      };

      socket.onclose = () => {

        if (stopped) return;

        setConnected(false);

        reconnectTimer = setTimeout(
          connect,
          3000
        );
      };

      socket.onerror = () => {

        socket?.close();
      };
    }

    void refresh();

    connect();

    const timer = setInterval(
      refresh,
      5000
    );

    return () => {

      stopped = true;

      clearInterval(timer);

      clearTimeout(reconnectTimer);

      socket?.close();
    };

  }, [refresh]);

  return (
    <SOCContext.Provider
      value={{
        events,
        threats,
        stats,
        analytics,
        health,
        connected,
        loading,
        error,
        refresh,
      }}
    >
      {children}
    </SOCContext.Provider>
  );
}

export function useSOC() {

  const context = useContext(SOCContext);

  if (!context) {

    throw new Error(
      "useSOC must be used inside SOCProvider"
    );
  }

  return context;
}