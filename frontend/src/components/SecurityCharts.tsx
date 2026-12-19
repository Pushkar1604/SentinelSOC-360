"use client";

import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { useSOC } from "@/context/SOCContext";

const COLORS: Record<string, string> = {
  CRITICAL: "#ef4444",
  HIGH: "#f97316",
  MEDIUM: "#eab308",
  LOW: "#22c55e",
  INFO: "#38bdf8",
};

const tooltipStyle = {
  backgroundColor: "#101827",
  border: "1px solid #263449",
  borderRadius: "8px",
  color: "#e2e8f0",
};

export function ActivityChart() {

  const { analytics } = useSOC();

  return (
    <section className="panel chart-panel">

      <h3>Security Event Activity</h3>

      <p className="muted">
        Last 24 hourly buckets · UTC
      </p>

      <div className="chart-container">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <AreaChart
            data={analytics?.timeline || []}
          >

            <defs>
              <linearGradient
                id="eventGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#22d3ee"
                  stopOpacity={0.35}
                />

                <stop
                  offset="95%"
                  stopColor="#22d3ee"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#243044"
            />

            <XAxis
              dataKey="hour"
              stroke="#8493a8"
              fontSize={11}
            />

            <YAxis
              stroke="#8493a8"
              fontSize={11}
              allowDecimals={false}
            />

            <Tooltip
              contentStyle={tooltipStyle}
            />

            <Area
              type="monotone"
              dataKey="events"
              name="Security events"
              stroke="#22d3ee"
              strokeWidth={2}
              fill="url(#eventGradient)"
              isAnimationActive={false}
            />

          </AreaChart>

        </ResponsiveContainer>

      </div>

    </section>
  );
}

export function SeverityChart() {

  const { analytics } = useSOC();

  const data =
    analytics?.severity_distribution || [];

  return (
    <section className="panel chart-panel">

      <h3>Severity Distribution</h3>

      <p className="muted">
        All stored security events
      </p>

      <div className="chart-container">

        {data.length === 0 ? (

          <p className="empty-state">
            No severity data available.
          </p>

        ) : (

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <PieChart>

              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
                isAnimationActive={false}
              >

                {data.map((entry) => (

                  <Cell
                    key={entry.name}
                    fill={
                      COLORS[entry.name] ||
                      "#64748b"
                    }
                  />

                ))}

              </Pie>

              <Tooltip
                contentStyle={tooltipStyle}
              />

              <Legend />

            </PieChart>

          </ResponsiveContainer>

        )}

      </div>

    </section>
  );
}

export function EventTypeChart() {

  const { analytics } = useSOC();

  return (
    <section className="panel chart-panel">

      <h3>Top Event Categories</h3>

      <p className="muted">
        Most frequently recorded events
      </p>

      <div className="chart-container chart-tall">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <BarChart
            data={analytics?.event_types || []}
            layout="vertical"
            margin={{
              left: 15,
              right: 20,
            }}
          >

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#243044"
            />

            <XAxis
              type="number"
              stroke="#8493a8"
              allowDecimals={false}
            />

            <YAxis
              type="category"
              dataKey="name"
              width={140}
              stroke="#8493a8"
              fontSize={11}
            />

            <Tooltip
              contentStyle={tooltipStyle}
            />

            <Bar
              dataKey="value"
              name="Events"
              fill="#818cf8"
              radius={[0, 5, 5, 0]}
              isAnimationActive={false}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </section>
  );
}