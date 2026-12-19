"use client";

import {
  Menu,
  Wifi,
  WifiOff,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { useSOC } from "@/context/SOCContext";

export default function Header({
  onMenu,
}: {
  onMenu: () => void;
}) {

  const {
    connected,
    health,
    refresh,
  } = useSOC();

  return (
    <header className="topbar">

      <div className="topbar-left">

        <button
          className="menu-button"
          onClick={onMenu}
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <ShieldCheck
          size={21}
          color="#22d3ee"
        />

        <span>Security Operations Centre</span>

      </div>

      <div className="topbar-actions">

        <span
          className={`connection ${
            connected ? "online" : "offline"
          }`}
        >
          {connected ? (
            <Wifi size={15} />
          ) : (
            <WifiOff size={15} />
          )}

          {connected ? "LIVE" : "OFFLINE"}
        </span>

        <span
          className={`connection ${
            health?.database === "CONNECTED"
              ? "online"
              : "offline"
          }`}
        >
          DB: {health?.database === "CONNECTED"
            ? "ONLINE"
            : "UNKNOWN/OFFLINE"}
        </span>

        <button
          className="action-button"
          onClick={() => void refresh()}
          aria-label="Refresh dashboard"
        >
          <RefreshCw size={16} />
        </button>

      </div>

    </header>
  );
}