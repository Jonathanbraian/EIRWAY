import type { Metadata } from "next";

// Always render per request: pages depend on the visitor's session.
export const dynamic = "force-dynamic";

// The signed-in app is never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return children;
}
