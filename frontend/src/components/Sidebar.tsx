"use client";

import Link from "next/link";

import { usePathname } from "next/navigation";

import {
  Shield,
  LayoutDashboard,
  Activity,
  ShieldAlert,
  ChartNoAxesCombined,
  Search,
  Server,
  X,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Live Events",
    href: "/events",
    icon: Activity,
  },
  {
    label: "Threat Monitoring",
    href: "/threats",
    icon: ShieldAlert,
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    label: "Investigations",
    href: "/investigations",
    icon: Search,
  },
  {
    label: "System Health",
    href: "/health",
    icon: Server,
  },
];

export default function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {

  const pathname = usePathname();

  return (
    <aside
      className={`sidebar ${
        open ? "sidebar-open" : ""
      }`}
    >

      <div className="sidebar-brand">

        <div className="brand-icon">
          <Shield size={25} />
        </div>

        <div>
          <h2>SentinelSOC</h2>
          <span>360 SECURITY PLATFORM</span>
        </div>

        <button
          className="mobile-close"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={20} />
        </button>

      </div>

      <p className="nav-heading">
        WORKSPACE
      </p>

      <nav className="navigation">

        {navigation.map((item) => {

          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`nav-link ${
                active ? "nav-active" : ""
              }`}
            >
              <item.icon size={19} />

              <span>{item.label}</span>
            </Link>
          );
        })}

      </nav>

      <div className="sidebar-bottom">

        <div className="workspace-info">
          <Shield size={18} />

          <div>
            <strong>Local SOC</strong>
            <p>Development workspace</p>
          </div>
        </div>

        <p className="version">
          SentinelSOC 360 · v2.0
        </p>

      </div>

    </aside>
  );
}