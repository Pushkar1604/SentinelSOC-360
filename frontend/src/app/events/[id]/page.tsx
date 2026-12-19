"use client";

import {
  useEffect,
  useState,
} from "react";

import { useParams } from "next/navigation";

import Link from "next/link";

import {
  ArrowLeft,
  Save,
  ShieldAlert,
} from "lucide-react";

import {
  getEvent,
  updateEvent,
  SecurityEvent,
  EventStatus,
} from "@/lib/api";

import { useSOC } from "@/context/SOCContext";

import SeverityBadge from "@/components/SeverityBadge";

export default function EventDetailsPage() {

  const params = useParams();

  const id = Number(params.id);

  const { refresh } = useSOC();

  const [event, setEvent] =
    useState<SecurityEvent | null>(null);

  const [status, setStatus] =
    useState<EventStatus>("OPEN");

  const [notes, setNotes] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  useEffect(() => {

    let cancelled = false;

    setLoading(true);
    setEvent(null);
    setError("");
    setMessage("");

    if (!Number.isSafeInteger(id) || id < 1) {

      setError("Invalid event ID");

      setLoading(false);

      return;
    }

    getEvent(id)
      .then((data) => {

        if (cancelled) return;

        setEvent(data);

        setStatus(data.status);

        setNotes(
          data.analyst_notes || ""
        );
      })
      .catch((err) => {

        if (!cancelled) {
          setError(err.message);
        }
      })
      .finally(() => {

        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };

  }, [id]);

  async function saveInvestigation() {

    setSaving(true);

    setError("");

    setMessage("");

    try {

      const updated = await updateEvent(
        id,
        status,
        notes
      );

      setEvent(updated);

      setMessage(
        "Investigation saved successfully."
      );

      await refresh();

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save investigation"
      );

    } finally {

      setSaving(false);
    }
  }

  if (loading) {

    return (
      <p>Loading event details...</p>
    );
  }

  if (!event) {

    return (
      <div className="error-banner">
        {error || "Event not found"}
      </div>
    );
  }

  const details = [
    {
      label: "Source IP",
      value: event.source_ip,
    },
    {
      label: "Destination IP",
      value: event.destination_ip,
    },
    {
      label: "Log Source",
      value: event.source,
    },
    {
      label: "Event Timestamp",
      value: new Date(
        event.timestamp
      ).toLocaleString(),
    },
    {
      label: "Current Status",
      value: event.status,
    },
    {
      label: "Last Updated",
      value: event.updated_at
        ? new Date(
            event.updated_at
          ).toLocaleString()
        : "Not updated",
    },
  ];

  return (
    <div className="page-stack">

      <Link
        href="/events"
        className="back-link"
      >
        <ArrowLeft size={17} />

        Back to Events
      </Link>

      <div className="page-heading">

        <p className="eyebrow">
          INVESTIGATION · EVT-{event.id}
        </p>

        <h1>{event.event_type}</h1>

        <SeverityBadge
          severity={event.severity}
        />

      </div>

      <div className="investigation-grid">

        <section className="panel panel-padding">

          <h3>Event Information</h3>

          <div className="detail-grid">

            {details.map((item) => (

              <div
                key={item.label}
                className="detail-item"
              >

                <span className="muted">
                  {item.label}
                </span>

                <strong>{item.value}</strong>

              </div>

            ))}

          </div>

          <h3>Event Description</h3>

          <div className="description-box">
            {event.message}
          </div>

        </section>

        <section className="panel panel-padding">

          <h3>Investigation Management</h3>

          <label className="field-label">
            Investigation Status
          </label>

          <select
            className="full-width"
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

          <label className="field-label">
            Analyst Notes
          </label>

          <textarea
            value={notes}
            onChange={(e) =>
              setNotes(e.target.value)
            }
            rows={8}
            maxLength={10000}
            placeholder="Document your findings, observations and remediation actions..."
          />

          <button
            className="primary-button"
            onClick={saveInvestigation}
            disabled={saving}
          >
            <Save size={17} />

            {saving
              ? "Saving..."
              : "Save Investigation"}
          </button>

          {message && (
            <p className="success-message">
              {message}
            </p>
          )}

          {error && (
            <p className="error-banner">
              {error}
            </p>
          )}

        </section>

      </div>

      <section className="panel panel-padding">

        <h3 className="inline-heading">

          <ShieldAlert size={20} />

          Analyst Investigation Guidance

        </h3>

        <p className="muted">
          Review the event source, verify the
          affected asset, correlate related
          events, document findings and
          determine whether the alert
          represents a genuine threat.
        </p>

        <p className="muted">
          Severity alone does not confirm
          malicious activity.
        </p>

      </section>

    </div>
  );
}