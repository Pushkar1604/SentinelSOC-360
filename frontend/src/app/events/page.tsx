"use client";

import {
  useState,
  useMemo,
  useEffect,
} from "react";

import { Search } from "lucide-react";

import { useSOC } from "@/context/SOCContext";

import {
  getEvents,
  SecurityEvent,
} from "@/lib/api";

import EventTable from "@/components/EventTable";

export default function EventsPage() {

  const { events, connected } = useSOC();

  const [search, setSearch] = useState("");

  const [severity, setSeverity] =
    useState("ALL");

  const [status, setStatus] =
    useState("ALL");

  const [results, setResults] =
    useState<SecurityEvent[]>([]);

  const [error, setError] = useState("");

  const [loading, setLoading] =
    useState(false);

  const filtered =
    search.trim() !== "" ||
    severity !== "ALL" ||
    status !== "ALL";

  useEffect(() => {

    if (!filtered) return;

    let cancelled = false;

    const load = async () => {

      setLoading(true);

      try {

        const params: Record<string, string> = {
          limit: "200",
        };

        if (search.trim()) {
          params.search = search.trim();
        }

        if (severity !== "ALL") {
          params.severity = severity;
        }

        if (status !== "ALL") {
          params.status = status;
        }

        const data = await getEvents(params);

        if (!cancelled) {

          setResults(data);

          setError("");
        }

      } catch (err) {

        if (!cancelled) {

          setError(
            err instanceof Error
              ? err.message
              : "Search failed"
          );
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    const debounce = setTimeout(load, 350);

    const timer = setInterval(load, 5000);

    return () => {

      cancelled = true;

      clearTimeout(debounce);

      clearInterval(timer);
    };

  }, [search, severity, status, filtered]);

  const displayed = useMemo(
    () => filtered ? results : events,
    [filtered, results, events]
  );

  return (
    <div className="page-stack">

      <div className="page-heading">

        <p className="eyebrow">
          SECURITY TELEMETRY
        </p>

        <h1>Live Security Events</h1>

        <p className="muted">
          Search, filter and inspect security
          events stored in PostgreSQL.
        </p>

      </div>

      <section className="panel">

        <div className="panel-heading">

          <div>

            <h3>Event Explorer</h3>

            <p className="muted">
              Showing {displayed.length} records
              · Maximum 200
            </p>

          </div>

          <span
            className={`connection ${
              connected ? "online" : "offline"
            }`}
          >
            {connected
              ? "STREAMING"
              : "DISCONNECTED"}
          </span>

        </div>

        <div className="filter-bar">

          <div className="search-input">

            <Search size={17} />

            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search IP, event or source..."
            />

          </div>

          <select
            value={severity}
            onChange={(e) =>
              setSeverity(e.target.value)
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

          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value)
            }
          >
            {[
              "ALL",
              "OPEN",
              "INVESTIGATING",
              "RESOLVED",
              "FALSE_POSITIVE",
            ].map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>

          <button
            className="action-button"
            onClick={() => {
              setSearch("");
              setSeverity("ALL");
              setStatus("ALL");
            }}
          >
            Reset
          </button>

        </div>

        {filtered && loading && (
          <p className="muted panel-padding">
            Searching database...
          </p>
        )}

        {filtered && error && (
          <p className="error-banner">
            {error}
          </p>
        )}

        <EventTable events={displayed} />

      </section>

    </div>
  );
}