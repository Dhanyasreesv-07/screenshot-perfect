import { createFileRoute, redirect } from "@tanstack/react-router";
import { SESSION_KEY } from "@/lib/ledger";
import { AppShell } from "@/components/ledger/shell";
export const Route = createFileRoute("/_demo")({
  ssr: false,
  beforeLoad: () => {
    if (sessionStorage.getItem(SESSION_KEY) !== "signed-in") throw redirect({ to: "/login" });
  },
  component: AppShell,
});
