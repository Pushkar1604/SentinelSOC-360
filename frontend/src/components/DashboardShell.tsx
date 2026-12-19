"use client";

import {
  ReactNode,
  useState,
} from "react";

import Sidebar from "./Sidebar";
import Header from "./Header";

import {
  SOCProvider,
  useSOC,
} from "@/context/SOCContext";

function ShellContent({
  children,
}: {
  children: ReactNode;
}) {

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const { error } = useSOC();

  return (
    <div className="app-shell">

      <Sidebar
        open={sidebarOpen}
        onClose={() =>
          setSidebarOpen(false)
        }
      />

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={() =>
            setSidebarOpen(false)
          }
          aria-label="Close navigation"
        />
      )}

      <div className="main-area">

        <Header
          onMenu={() =>
            setSidebarOpen(true)
          }
        />

        <main className="page-content">

          {error && (
            <div className="error-banner">
              Data connection error: {error}.
              Displayed data may be stale.
            </div>
          )}

          {children}

        </main>

        <footer className="app-footer">
          SentinelSOC 360 · Local SOC Prototype
        </footer>

      </div>

    </div>
  );
}

export default function DashboardShell({
  children,
}: {
  children: ReactNode;
}) {

  return (
    <SOCProvider>

      <ShellContent>
        {children}
      </ShellContent>

    </SOCProvider>
  );
}