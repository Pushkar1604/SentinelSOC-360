import type { Metadata } from "next";
import "./globals.css";

import DashboardShell from "@/components/DashboardShell";

export const metadata: Metadata = {
  title: "SentinelSOC 360",
  description: "Enterprise Security Operations Centre",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <DashboardShell>
          {children}
        </DashboardShell>
      </body>
    </html>
  );
}