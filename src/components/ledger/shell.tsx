import { useState, useEffect, type ReactNode } from "react";
import { Link, Outlet, useNavigate, useLocation, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Mic,
  Users,
  ArrowLeftRight,
  Settings,
  BookOpen,
  LogOut,
  Globe,
  ChevronDown,
  ShieldCheck,
  Store,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLedger } from "./provider";
import { SESSION_KEY } from "@/lib/ledger";
import { languages, type TranslationKey } from "@/lib/i18n";
export const navItems = [
  { to: "/", key: "dashboard", icon: LayoutDashboard },
  { to: "/voice", key: "voice", icon: Mic },
  { to: "/customers", key: "customers", icon: Users },
  { to: "/transactions", key: "transactions", icon: ArrowLeftRight },
  { to: "/settings", key: "settings", icon: Settings },
] as const;
export function Brand() {
  return (
    <Link to="/" className="brand">
      <span className="brand-symbol">
        <BookOpen strokeWidth={1.8} />
      </span>
      <span>
        SHOP LEDGER
        <span className="block text-[9px] font-medium text-muted-foreground mt-0.5">
          SMALL SHOP. CLEAR ACCOUNTS.
        </span>
      </span>
    </Link>
  );
}
export function AppShell({ children }: { children?: ReactNode } = {}) {
  const { ready, storageError, t, language } = useLedger();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const router = useRouter();
  const location = useLocation();
  const [shop, setShop] = useState("Sri Lakshmi Stores");
  useEffect(() => {
    const read = () => {
      try {
        const raw = localStorage.getItem("shop-ledger-profile");
        if (raw) {
          const p = JSON.parse(raw) as { shop?: string };
          if (p.shop) setShop(p.shop);
        }
      } catch {}
    };
    read();
    window.addEventListener("shop-profile", read);
    return () => window.removeEventListener("shop-profile", read);
  }, []);
  async function logout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    sessionStorage.removeItem(SESSION_KEY);
    await navigate({ to: "/login", replace: true });
    router.invalidate();
  }
  function nav(mobile = false) {
    return (
      <nav
        className={mobile ? "mobile-nav" : "mt-10 space-y-2"}
        aria-label={mobile ? "Mobile navigation" : "Main navigation"}
      >
        {navItems.map((item) => {
          const active =
            item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
          return (
            <Link key={item.to} to={item.to} className={`nav-item ${active ? "active" : ""}`}>
              <item.icon />
              <span>{t(item.key as TranslationKey)}</span>
            </Link>
          );
        })}
      </nav>
    );
  }
  return (
    <>
      <aside className="app-sidebar">
        <div className="px-2">
          <Brand />
        </div>
        <div className="mt-8 mx-2 border-b border-border pb-6 flex items-center gap-3">
          <span className="stat-icon bg-muted text-muted-foreground">
            <Store size={19} />
          </span>
          <div className="min-w-0">
            <div className="font-semibold text-[13px] truncate" title={shop}>
              {shop}
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Your everyday shop companion
            </div>
          </div>
        </div>
        {nav()}
        <div className="mt-auto px-3">
          <div className="border-t border-border pt-5 mb-5 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck size={16} className="text-primary" />
            {t("localData")}
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground"
            onClick={logout}
          >
            <LogOut />
            {t("logout")}
          </Button>
        </div>
      </aside>
      <div className="app-body">
        <header className="topbar">
          <div className="hidden min-[701px]:flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays size={17} />
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
          <div className="min-[701px]:hidden">
            <Brand />
          </div>
          <div className="flex items-center gap-5">
            <Button variant="ghost" asChild className="text-muted-foreground hidden sm:inline-flex">
              <Link to="/settings">
                <Globe />
                <span>{languages.find((l) => l.id === language)?.native}</span>
                <ChevronDown size={12} />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title={t("logout")}
              aria-label={t("logout")}
              onClick={logout}
              className="min-[701px]:hidden"
            >
              <LogOut />
            </Button>
            <Link
              to="/settings"
              className="avatar hidden min-[701px]:inline-flex"
              aria-label="Shop profile"
            >
              SL
            </Link>
          </div>
        </header>
        {!ready ? (
          <div className="page text-muted-foreground">Opening your ledger…</div>
        ) : storageError ? (
          <div className="page">
            <p role="alert" className="form-error">
              {storageError}
            </p>
          </div>
        ) : (
          (children ?? <Outlet />)
        )}
        <footer className="hidden min-[701px]:flex items-center justify-between border-t border-border mx-10 py-6 text-[11px] text-muted-foreground">
          <span>Made for your shop. Built for your peace of mind.</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {t("localData")}
          </span>
        </footer>
      </div>
      {nav(true)}
    </>
  );
}
