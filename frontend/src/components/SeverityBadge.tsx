import type { Severity } from "@/lib/api";

export default function SeverityBadge({
  severity,
}: {
  severity: Severity;
}) {

  return (
    <span
      className={`severity-badge severity-${severity.toLowerCase()}`}
    >
      <span className="severity-dot" />

      {severity}
    </span>
  );
}