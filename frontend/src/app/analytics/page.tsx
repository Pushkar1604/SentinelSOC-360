"use client";

import {
  ActivityChart,
  SeverityChart,
  EventTypeChart,
} from "@/components/SecurityCharts";

import { useSOC } from "@/context/SOCContext";

export default function AnalyticsPage() {

  const { stats } = useSOC();

  const resolutionRate =
    stats.total_events > 0
      ? (
          stats.resolved /
          stats.total_events
        ) * 100
      : 0;

  return (
    <div className="page-stack">

      <div className="page-heading">

        <p className="eyebrow">
          SECURITY ANALYTICS
        </p>

        <h1>Analytics & Reporting</h1>

        <p className="muted">
          Explore security event patterns,
          severity and investigation outcomes.
        </p>

      </div>

      <div className="charts-grid">

        <ActivityChart />

        <SeverityChart />

      </div>

      <EventTypeChart />

      <section className="panel panel-padding">

        <h3>Investigation Performance</h3>

        <div className="performance-grid">

          <div className="detail-item">
            <span className="muted">
              Open Events
            </span>

            <strong>{stats.open_events}</strong>
          </div>

          <div className="detail-item">
            <span className="muted">
              Investigating
            </span>

            <strong>{stats.investigating}</strong>
          </div>

          <div className="detail-item">
            <span className="muted">
              Resolved
            </span>

            <strong>{stats.resolved}</strong>
          </div>

          <div className="detail-item">
            <span className="muted">
              False Positives
            </span>

            <strong>{stats.false_positive}</strong>
          </div>

        </div>

        <div className="resolution-heading">

          <span>Resolved event percentage</span>

          <strong>
            {resolutionRate.toFixed(1)}%
          </strong>

        </div>

        <div className="progress-track">

          <div
            style={{
              width: `${resolutionRate}%`,
            }}
          />

        </div>

      </section>

    </div>
  );
}