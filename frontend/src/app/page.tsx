"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Shield,
  Activity,
  AlertTriangle,
  Radio,
  Database,
  RefreshCw,
  Search,
  Clock,
  Wifi,
  WifiOff,
} from "lucide-react";

import {
  getEvents,
  getStats,
  WS_URL,
  SecurityEvent,
  DashboardStats,
} from "@/lib/api";

const initialStats: DashboardStats = {
  total_events: 0,
  critical: 0,
  high: 0,
  medium: 0,
  low: 0,
  info: 0,
  open_events: 0,
};

const severityStyles: Record<string, string> = {
  CRITICAL: "severity-critical",
  HIGH: "severity-high",
  MEDIUM: "severity-medium",
  LOW: "severity-low",
  INFO: "severity-info",
};

export default function Home() {
  const [events, setEvents] =
    useState<SecurityEvent[]>([]);

  const [stats, setStats] =
    useState<DashboardStats>(initialStats);

  const [connected, setConnected] =
    useState(false);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [severity, setSeverity] =
    useState("ALL");

  const [lastUpdated, setLastUpdated] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function loadDashboard() {
    setLoading(true);

    try {
      const [eventData, statsData] =
        await Promise.all([
          getEvents(),
          getStats(),
        ]);

      setEvents(eventData);
      setStats(statsData);
      setError("");

      setLastUpdated(
        new Date().toLocaleTimeString()
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to backend"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let socket: WebSocket | null = null;

    let reconnectTimer:
      ReturnType<typeof setTimeout>;

    let stopped = false;

    function connect() {
      if (stopped) return;

      socket = new WebSocket(WS_URL);

      socket.onopen = () => {
        if (stopped) return;

        setConnected(true);

        void loadDashboard();
      };

      socket.onmessage = (message) => {
        if (stopped) return;

        try {
          const payload = JSON.parse(
            message.data
          );

          if (payload.type === "NEW_EVENT") {
            const event =
              payload.data as SecurityEvent;

            setEvents((previous) => {
              const merged = [
                event,
                ...previous.filter(
                  (item) =>
                    item.id !== event.id
                ),
              ];

              return merged
                .sort((a, b) => b.id - a.id)
                .slice(0, 100);
            });

            setLastUpdated(
              new Date().toLocaleTimeString()
            );
          }
        } catch (err) {
          console.error(
            "Invalid WebSocket message",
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

    void loadDashboard();

    connect();

    const statsTimer = setInterval(
      async () => {
        try {
          const data = await getStats();

          if (!stopped) {
            setStats(data);
          }
        } catch {
          // Retry during the next interval.
        }
      },
      3000
    );

    return () => {
      stopped = true;

      clearTimeout(reconnectTimer);
      clearInterval(statsTimer);

      socket?.close();
    };
  }, []);

  const filteredEvents = useMemo(() => {
    const query = search.toLowerCase();

    return events.filter((event) => {
      const matchesSeverity =
        severity === "ALL" ||
        event.severity === severity;

      const matchesSearch = [
        event.event_type,
        event.source_ip,
        event.destination_ip,
        event.message,
        event.source,
      ].some((value) =>
        value.toLowerCase().includes(query)
      );

      return (
        matchesSeverity && matchesSearch
      );
    });
  }, [events, search, severity]);

  const cards = [
    {
      label: "Total Events",
      value: stats.total_events,
      icon: Activity,
      color: "text-cyan-400",
    },
    {
      label: "Critical Alerts",
      value: stats.critical,
      icon: AlertTriangle,
      color: "text-red-400",
    },
    {
      label: "High Severity",
      value: stats.high,
      icon: Shield,
      color: "text-orange-400",
    },
    {
      label: "Open Events",
      value: stats.open_events,
      icon: Database,
      color: "text-emerald-400",
    },
  ];

  return (
    <main className="min-h-screen">

      {/* Header */}

      <header className="header">
        <div className="brand">
          <div className="brand-icon">
            <Shield size={28} />
          </div>

          <div>
            <h1 className="brand-title">
              SentinelSOC
              <span className="text-cyan-400">
                {" "}360
              </span>
            </h1>

            <p className="muted text-xs">
              SECURITY OPERATIONS CENTRE
            </p>
          </div>
        </div>

        <div
          className={
            connected
              ? "connection online"
              : "connection offline"
          }
        >
          {connected ? (
            <Wifi size={16} />
          ) : (
            <WifiOff size={16} />
          )}

          {connected
            ? "LIVE CONNECTION"
            : "DISCONNECTED"}
        </div>
      </header>

      <div className="dashboard">

        {/* Dashboard title */}

        <section className="section-heading">
          <div>
            <p className="eyebrow">
              SECURITY COMMAND CENTRE
            </p>

            <h2 className="text-3xl font-bold">
              Security Overview
            </h2>

            <p className="muted mt-2">
              Real-time security event monitoring
              and threat visibility.
            </p>
          </div>

          <button
            className="action-button"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={
                loading ? "animate-spin" : ""
              }
            />
            Refresh
          </button>
        </section>

        {error && (
          <div className="error-banner">
            Backend error: {error}
          </div>
        )}

        {/* KPI cards */}

        <section className="kpi-grid">
          {cards.map((card) => (
            <div
              key={card.label}
              className="panel kpi-card"
            >
              <div className="kpi-heading">
                <span className="muted">
                  {card.label}
                </span>

                <card.icon
                  size={22}
                  className={card.color}
                />
              </div>

              <p className="kpi-value">
                {card.value.toLocaleString()}
              </p>

              <p className="muted text-xs">
                All stored security events
              </p>
            </div>
          ))}
        </section>

        {/* Severity distribution */}

        <section className="panel distribution">
          <h3 className="panel-title">
            Threat Severity Distribution
          </h3>

          {[
            {
              name: "CRITICAL",
              value: stats.critical,
              color: "#ef4444",
            },
            {
              name: "HIGH",
              value: stats.high,
              color: "#f97316",
            },
            {
              name: "MEDIUM",
              value: stats.medium,
              color: "#eab308",
            },
            {
              name: "LOW",
              value: stats.low,
              color: "#22c55e",
            },
            {
              name: "INFO",
              value: stats.info,
              color: "#38bdf8",
            },
          ].map((item) => (
            <div
              className="severity-row"
              key={item.name}
            >
              <span className="severity-label">
                {item.name}
              </span>

              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    background: item.color,
                    width: `${
                      stats.total_events
                        ? (item.value /
                            stats.total_events) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <span className="severity-count">
                {item.value}
              </span>
            </div>
          ))}
        </section>

        {/* Live security events */}

        <section className="panel event-panel">
          <div className="event-header">
            <div>
              <h3 className="panel-title flex items-center gap-2">
                <Radio
                  size={20}
                  className="text-cyan-400"
                />
                Live Security Events
              </h3>

              <p className="muted text-sm mt-1">
                Streaming security telemetry
              </p>
            </div>

            <div className="filters">
              <div className="search-box">
                <Search size={16} />

                <input
                  placeholder="Search events..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                />
              </div>

              <select
                value={severity}
                onChange={(event) =>
                  setSeverity(event.target.value)
                }
              >
                {[
                  "ALL",
                  "CRITICAL",
                  "HIGH",
                  "MEDIUM",
                  "LOW",
                  "INFO",
                ].map((level) => (
                  <option
                    key={level}
                    value={level}
                  >
                    {level}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Event Type</th>
                  <th>Source IP</th>
                  <th>Destination</th>
                  <th>Severity</th>
                  <th>Source</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredEvents.map((event) => (
                  <tr
                    key={event.id}
                    title={event.message}
                  >
                    <td className="mono">
                      {new Date(
                        event.timestamp
                      ).toLocaleString()}
                    </td>

                    <td>{event.event_type}</td>

                    <td className="mono">
                      {event.source_ip}
                    </td>

                    <td className="mono">
                      {event.destination_ip}
                    </td>

                    <td>
                      <span
                        className={`severity-badge ${
                          severityStyles[
                            event.severity
                          ] || ""
                        }`}
                      >
                        {event.severity}
                      </span>
                    </td>

                    <td>{event.source}</td>

                    <td className="text-cyan-400">
                      {event.status}
                    </td>
                  </tr>
                ))}

                {filteredEvents.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="empty-state"
                    >
                      No matching security events.
                      Waiting for telemetry...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>
            SentinelSOC 360 v1.0.0
          </span>

          <span className="flex items-center gap-2">
            <Clock size={14} />

            Last updated:{" "}
            {lastUpdated || "Waiting..."}
          </span>
        </footer>
      </div>
    </main>
  );
}