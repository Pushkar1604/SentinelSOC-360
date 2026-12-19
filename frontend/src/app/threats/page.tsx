"use client";

import {
  ShieldAlert,
  AlertTriangle,
  Network,
} from "lucide-react";

import { useSOC } from "@/context/SOCContext";

import StatCard from "@/components/StatCard";

import EventTable from "@/components/EventTable";

export default function ThreatsPage() {

  const {
    stats,
    threats,
    analytics,
  } = useSOC();

  return (
    <div className="page-stack">

      <div className="page-heading">

        <p className="eyebrow">
          THREAT INTELLIGENCE
        </p>

        <h1>Threat Monitoring</h1>

        <p className="muted">
          Monitor unresolved high-severity
          security events and observed sources.
        </p>

      </div>

      <div className="three-column-grid">

        <StatCard
          title="Critical Events"
          value={stats.critical}
          description="All stored critical events"
          icon={ShieldAlert}
          color="#ef4444"
        />

        <StatCard
          title="High Severity"
          value={stats.high}
          description="All stored high-severity events"
          icon={AlertTriangle}
          color="#f97316"
        />

        <StatCard
          title="Recent Active Threat Alerts"
          value={threats.length}
          description="Latest unresolved alerts, max 100"
          icon={Network}
          color="#22d3ee"
        />

      </div>

      <section className="panel panel-padding">

        <h3>Top Observed Threat Sources</h3>

        <p className="muted">
          IPs associated with high and critical
          events across stored records.
          These are not confirmed malicious IPs.
        </p>

        <div className="source-list">

          {(analytics?.top_sources || [])
            .map((source, index) => (

              <div
                className="source-row"
                key={source.ip}
              >

                <span className="source-rank">
                  {index + 1}
                </span>

                <span className="mono">
                  {source.ip}
                </span>

                <div className="source-bar">

                  <div
                    style={{
                      width: `${
                        (
                          source.count /
                          Math.max(
                            1,
                            analytics?.top_sources[0]
                              ?.count || 1
                          )
                        ) * 100
                      }%`,
                    }}
                  />

                </div>

                <strong>
                  {source.count}
                </strong>

              </div>

            ))}

          {!analytics?.top_sources.length && (
            <p className="empty-state">
              No threat sources recorded.
            </p>
          )}

        </div>

      </section>

      <section className="panel">

        <div className="panel-heading">

          <div>

            <h3>Active Threat Alerts</h3>

            <p className="muted">
              Unresolved critical and high alerts
            </p>

          </div>

        </div>

        <EventTable events={threats} />

      </section>

    </div>
  );
}