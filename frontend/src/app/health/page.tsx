"use client";

import {
  Server,
  Database,
  Wifi,
  Clock,
  Activity,
  Users,
} from "lucide-react";

import { useSOC } from "@/context/SOCContext";

import StatCard from "@/components/StatCard";

function formatUptime(seconds: number) {

  const hours = Math.floor(
    seconds / 3600
  );

  const minutes = Math.floor(
    (seconds % 3600) / 60
  );

  return `${hours}h ${minutes}m`;
}

export default function HealthPage() {

  const {
    health,
    connected,
    error,
    refresh,
  } = useSOC();

  const backendOnline =
    Boolean(health) &&
    !error;

  const databaseOnline =
    health?.database === "CONNECTED" &&
    !error;

  const services = [
    {
      name: "FastAPI Backend",
      description: "REST API service",
      online: backendOnline,
    },
    {
      name: "PostgreSQL Database",
      description: "Persistent security storage",
      online: databaseOnline,
    },
    {
      name: "WebSocket Stream",
      description: "Real-time telemetry channel",
      online: connected,
    },
  ];

  return (
    <div className="page-stack">

      <div className="page-heading">

        <p className="eyebrow">
          INFRASTRUCTURE MONITORING
        </p>

        <h1>System Health</h1>

        <p className="muted">
          Monitor application availability,
          database connectivity and event
          streaming infrastructure.
        </p>

      </div>

      <div className="three-column-grid">

        <StatCard
          title="Backend"
          value={
            backendOnline
              ? "ONLINE"
              : "UNKNOWN"
          }
          description="FastAPI service"
          icon={Server}
          color="#22d3ee"
        />

        <StatCard
          title="Database"
          value={
            databaseOnline
              ? "ONLINE"
              : "UNAVAILABLE"
          }
          description="PostgreSQL connectivity"
          icon={Database}
          color="#22c55e"
        />

        <StatCard
          title="Live Stream"
          value={
            connected
              ? "ONLINE"
              : "OFFLINE"
          }
          description="WebSocket connection"
          icon={Wifi}
          color="#a78bfa"
        />

        <StatCard
          title="Database Check"
          value={
            health && !error
              ? `${health.database_latency_ms} ms`
              : "N/A"
          }
          description="Database health query duration"
          icon={Activity}
          color="#f97316"
        />

        <StatCard
          title="Backend Uptime"
          value={
            health && !error
              ? formatUptime(
                  health.uptime_seconds
                )
              : "N/A"
          }
          description="Current backend process"
          icon={Clock}
          color="#38bdf8"
        />

        <StatCard
          title="Connected Clients"
          value={
            health && !error
              ? health.websocket_clients
              : "N/A"
          }
          description="Active WebSocket connections"
          icon={Users}
          color="#818cf8"
        />

      </div>

      <section className="panel panel-padding">

        <div className="panel-heading no-padding">

          <h3>Service Status</h3>

          <button
            className="action-button"
            onClick={() => void refresh()}
          >
            Refresh Health
          </button>

        </div>

        {services.map((service) => (

          <div
            className="service-row"
            key={service.name}
          >

            <div>

              <strong>{service.name}</strong>

              <p className="muted">
                {service.description}
              </p>

            </div>

            <span
              className={`connection ${
                service.online
                  ? "online"
                  : "offline"
              }`}
            >
              {service.online
                ? "OPERATIONAL"
                : "UNAVAILABLE / UNKNOWN"}
            </span>

          </div>

        ))}

        <p className="muted">
          Last health response:{" "}
          {health
            ? new Date(
                health.timestamp
              ).toLocaleString()
            : "Unavailable"}
        </p>

      </section>

    </div>
  );
}