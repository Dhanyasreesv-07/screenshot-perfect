import { createFileRoute, redirect } from "@tanstack/react-router";
import { SESSION_KEY } from "@/lib/ledger";
import { pageHead } from "@/lib/metadata";
import { AppShell } from "@/components/ledger/shell";
import { Dashboard } from "@/components/ledger/dashboard";
export const Route = createFileRoute("/")({
  ssr: false,
  beforeLoad: () => {
    if (sessionStorage.getItem(SESSION_KEY) !== "signed-in") throw redirect({ to: "/login" });
  },
  head: () =>
    pageHead(
      "Dashboard",
      "Your daily shop overview: customer balances, outstanding credit, collections and recent transactions.",
    ),
  component: Home,
});
function Home() {
  return <AppShellDashboard />;
}
function AppShellDashboard() {
  return (
    <AppShell>
      <Dashboard />
    </AppShell>
  );
}
