"use client";

import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import type { SecurityEvent } from "@/lib/api";

import SeverityBadge from "./SeverityBadge";

export default function EventTable({
  events,
}: {
  events: SecurityEvent[];
}) {

  return (
    <div className="table-wrapper">

      <table className="event-table">

        <thead>

          <tr>
            <th>Event ID</th>
            <th>Event Type</th>
            <th>Source IP</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Timestamp</th>
            <th>Action</th>
          </tr>

        </thead>

        <tbody>

          {events.map((event) => (

            <tr key={event.id}>

              <td className="mono">
                EVT-{event.id}
              </td>

              <td>
                <strong>
                  {event.event_type}
                </strong>

                <p className="table-subtitle">
                  {event.source}
                </p>
              </td>

              <td className="mono">
                {event.source_ip}
              </td>

              <td>
                <SeverityBadge
                  severity={event.severity}
                />
              </td>

              <td>
                <span
                  className={`status-badge status-${event.status.toLowerCase()}`}
                >
                  {event.status.replaceAll(
                    "_",
                    " "
                  )}
                </span>
              </td>

              <td className="mono">
                {new Date(
                  event.timestamp
                ).toLocaleString()}
              </td>

              <td>
                <Link
                  className="event-link"
                  href={`/events/${event.id}`}
                >
                  Inspect

                  <ArrowUpRight size={14} />
                </Link>
              </td>

            </tr>
          ))}

          {events.length === 0 && (

            <tr>
              <td
                colSpan={7}
                className="empty-state"
              >
                No security events found.
              </td>
            </tr>
          )}

        </tbody>

      </table>

    </div>
  );
}