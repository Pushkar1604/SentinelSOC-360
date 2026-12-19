"use client";

import {
  useState,
  useEffect,
} from "react";

import {
  FolderOpen,
  Search,
  CheckCircle,
  ShieldOff,
} from "lucide-react";

import { useSOC } from "@/context/SOCContext";

import {
  getEvents,
  SecurityEvent,
  EventStatus,
} from "@/lib/api";

import StatCard from "@/components/StatCard";

import EventTable from "@/components/EventTable";

export default function InvestigationsPage() {

  const { stats } = useSOC();

  const [status, setStatus] =
    useState<EventStatus>("INVESTIGATING");

  const [events, setEvents] =
    useState<SecurityEvent[]>([]);

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    let cancelled = false;

    setLoading(true);

    setEvents([]);

    async function load() {

      try {

        const data = await getEvents({
          status,
          limit: "200",
        });

        if (!cancelled) {

          setEvents(data);

          setError("");
        }

      } catch (err) {

        if (!cancelled) {

          setError(
            err instanceof Error
              ? err.message
              : "Unable to load investigations"
          );
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    const timer = setInterval(load, 5000);

    return () => {

      cancelled = true;

      clearInterval(timer);
    };

  }, [status]);

  return (
    <div className="page-stack">

      <div className="page-heading">

        <p className="eyebrow">
          INCIDENT MANAGEMENT
        </p>

        <h1>Security Investigations</h1>

        <p className="muted">
          Manage security alert investigations
          and track analyst decisions.
        </p>

      </div>

      <div className="kpi-grid">

        <StatCard
          title="Open"
          value={stats.open_events}
          description="Awaiting investigation"
          icon={FolderOpen}
          color="#38bdf8"
        />

        <StatCard
          title="Investigating"
          value={stats.investigating}
          description="Currently under review"
          icon={Search}
          color="#eab308"
        />

        <StatCard
          title="Resolved"
          value={stats.resolved}
          description="Marked resolved"
          icon={CheckCircle}
          color="#22c55e"
        />

        <StatCard
          title="False Positive"
          value={stats.false_positive}
          description="Marked non-malicious"
          icon={ShieldOff}
          color="#94a3b8"
        />

      </div>

      <section className="panel">

        <div className="panel-heading">

          <h3>Investigation Queue</h3>

          <select
            value={status}
            onChange={(e) =>
              setStatus(
                e.target.value as EventStatus
              )
            }
          >
            {[
              "OPEN",
              "INVESTIGATING",
              "RESOLVED",
              "FALSE_POSITIVE",
            ].map((item) => (

              <option
                key={item}
                value={item}
              >
                {item.replaceAll("_", " ")}
              </option>

            ))}
          </select>

        </div>

        {loading && (
          <p className="panel-padding muted">
            Loading investigations...
          </p>
        )}

        {error && (
          <p className="error-banner">
            {error}
          </p>
        )}

        <EventTable events={events} />

      </section>

    </div>
  );
}