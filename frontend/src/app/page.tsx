"use client";

import Link from "next/link";

import {
  Activity,
  ShieldAlert,
  AlertTriangle,
  FolderSearch,
} from "lucide-react";

import { useSOC } from "@/context/SOCContext";

import StatCard from "@/components/StatCard";

import EventTable from "@/components/EventTable";

import {
  ActivityChart,
  SeverityChart,
} from "@/components/SecurityCharts";

export default function OverviewPage() {

  const {
    stats,
    events,
    loading,
  } = useSOC();

  return (
    <div className="page-stack">

      <div className="page-heading">

        <p className="eyebrow">
          SECURITY COMMAND CENTRE
        </p>

        <h1>Security Overview</h1>

        <p className="muted">
          Real-time security monitoring,
          analytics and incident visibility.
        </p>

      </div>

      {loading && (
        <p className="muted">
          Loading security telemetry...
        </p>
      )}

      <div className="kpi-grid">

        <StatCard
          title="Total Events"
          value={stats.total_events}
          description="All recorded security events"
          icon={Activity}
          color="#22d3ee"
        />

        <StatCard
          title="Critical Alerts"
          value={stats.critical}
          description="Critical severity records"
          icon={ShieldAlert}
          color="#ef4444"
        />

        <StatCard
          title="High Severity"
          value={stats.high}
          description="High severity records"
          icon={AlertTriangle}
          color="#f97316"
        />

        <StatCard
          title="Active Investigations"
          value={stats.investigating}
          description="Events under investigation"
          icon={FolderSearch}
          color="#a78bfa"
        />

      </div>

      <div className="charts-grid">

        <ActivityChart />

        <SeverityChart />

      </div>

      <section className="panel">

        <div className="panel-heading">

          <div>

            <h3>Recent Security Events</h3>

            <p className="muted">
              Latest incoming security telemetry
            </p>

          </div>

          <Link
            href="/events"
            className="action-button"
          >
            View All Events
          </Link>

        </div>

        <EventTable
          events={events.slice(0, 10)}
        />

      </section>

    </div>
  );
}