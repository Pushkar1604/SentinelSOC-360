import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  description: string;
  icon: LucideIcon;
  color: string;
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: StatCardProps) {

  return (
    <div className="panel stat-card">

      <div className="stat-heading">

        <span>{title}</span>

        <div
          className="stat-icon"
          style={{
            color,
            backgroundColor: `${color}18`,
          }}
        >
          <Icon size={22} />
        </div>

      </div>

      <h2 className="stat-value">
        {typeof value === "number"
          ? value.toLocaleString()
          : value}
      </h2>

      <p className="muted">
        {description}
      </p>

    </div>
  );
}