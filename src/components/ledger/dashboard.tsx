import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Users,
  Wallet,
  ArrowLeftRight,
  IndianRupee,
  Mic,
  ArrowRight,
  UserPlus,
  History,
  CheckCircle2,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLedger } from "./provider";
import { CustomerForm } from "./forms";
import { TransactionTable } from "./table";
import { currency, dashboardTotals, sortedTransactions } from "@/lib/ledger";
import shopImage from "@/assets/kirana-shop.jpg";
export function Dashboard() {
  const { ledger, t } = useLedger();
  const [adding, setAdding] = useState(false);
  const stats = dashboardTotals(ledger);
  const cards = [
    {
      key: "totalCustomers" as const,
      value: String(stats.customers),
      note: t("registered"),
      icon: Users,
      tone: "bg-secondary text-primary",
    },
    {
      key: "outstanding" as const,
      value: currency(stats.outstanding),
      note: t("toCollect"),
      icon: Wallet,
      tone: "bg-credit-soft text-credit",
    },
    {
      key: "todayTransactions" as const,
      value: String(stats.todayCount),
      note: t("entries"),
      icon: ArrowLeftRight,
      tone: "bg-debit-soft text-debit",
    },
    {
      key: "collections" as const,
      value: currency(stats.collections),
      note: t("received"),
      icon: IndianRupee,
      tone: "bg-secondary text-primary",
    },
  ];
  return (
    <main className="page">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 text-primary text-xs font-semibold">
            <span className="w-5 h-px bg-primary" /> YOUR SHOP AT A GLANCE
          </div>
          <h1 className="page-title">
            {t("welcome")} <span className="text-primary">☀</span>
          </h1>
          <p className="page-subtitle">{t("overview")}</p>
        </div>
        <span className="hidden sm:flex items-center gap-1.5 bg-secondary text-primary px-3 py-1.5 rounded text-[11px] mt-3">
          <CheckCircle2 size={13} /> Ledger up to date
        </span>
      </div>
      <div className="stats-grid">
        {cards.map((c) => (
          <section className="stat-card" key={c.key}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[12px] text-muted-foreground font-medium">{t(c.key)}</h2>
              <span className={`stat-icon ${c.tone}`}>
                <c.icon size={19} />
              </span>
            </div>
            <p className="stat-value">{c.value}</p>
            <p className="text-[11px] text-muted-foreground mt-2">{c.note}</p>
          </section>
        ))}
      </div>
      <section className="voice-banner">
        <div className="flex items-center gap-5">
          <span className="voice-banner-icon">
            <Mic size={29} strokeWidth={1.7} />
          </span>
          <div>
            <span className="text-[10px] font-semibold text-primary uppercase">
              YOUR VOICE, YOUR LEDGER
            </span>
            <h2 className="text-[23px] font-semibold mt-1">{t("voiceTitle")}</h2>
            <p className="text-muted-foreground text-[13px] mt-2">{t("voiceSubtitle")}</p>
            <div className="text-primary text-[10px] mt-3">
              English <span className="mx-1.5">·</span> தமிழ் <span className="mx-1.5">·</span>{" "}
              हिन्दी <span className="mx-1.5">·</span> తెలుగు <span className="mx-1.5">·</span>{" "}
              മലയാളം
            </div>
          </div>
        </div>
        <Button variant="voice" size="lg" asChild className="shrink-0">
          <Link to="/voice">
            <Mic />
            {t("speak")}
            <ArrowRight />
          </Link>
        </Button>
      </section>
      <div className="dashboard-grid">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">{t("recent")}</h2>
            <Button variant="link" asChild className="h-auto p-0 text-xs">
              <Link to="/transactions">
                {t("viewAll")}
                <ArrowRight size={14} />
              </Link>
            </Button>
          </div>
          <div className="panel">
            <TransactionTable items={sortedTransactions(ledger.transactions).slice(0, 5)} compact />
            <div className="px-5 py-3 bg-muted text-[11px] text-muted-foreground flex items-center gap-2">
              <History size={13} />
              Latest 5 entries in your ledger
            </div>
          </div>
          <div className="flex items-center gap-3 mt-5 text-xs text-muted-foreground">
            <BookOpen size={17} className="text-primary" />
            <span>Every small entry adds up to a better day.</span>
          </div>
        </section>
        <aside className="dashboard-aside">
          <section>
            <h2 className="section-title mb-4">{t("quickActions")}</h2>
            <div className="panel px-4">
              <Button variant="ghost" className="quick-action" onClick={() => setAdding(true)}>
                <span className="stat-icon bg-secondary text-primary">
                  <UserPlus size={18} />
                </span>
                {t("addCustomer")}
                <ArrowRight className="ml-auto text-muted-foreground" />
              </Button>
              <Button variant="ghost" className="quick-action" asChild>
                <Link to="/customers">
                  <span className="stat-icon bg-debit-soft text-debit">
                    <Users size={18} />
                  </span>
                  {t("viewCustomers")}
                  <ArrowRight className="ml-auto text-muted-foreground" />
                </Link>
              </Button>
              <Button variant="ghost" className="quick-action" asChild>
                <Link to="/transactions">
                  <span className="stat-icon bg-credit-soft text-credit">
                    <History size={18} />
                  </span>
                  {t("viewHistory")}
                  <ArrowRight className="ml-auto text-muted-foreground" />
                </Link>
              </Button>
            </div>
          </section>
          <section className="mt-5 max-[900px]:mt-0 bg-surface border border-border rounded-lg px-5 pb-5 text-center">
            <img
              src={shopImage}
              alt="Neighbourhood kirana shop"
              width={1024}
              height={1024}
              loading="lazy"
              className="w-[165px] h-[155px] object-contain mx-auto mix-blend-multiply"
            />
            <h3 className="text-primary font-semibold text-[14px]">Your shop, in good hands.</h3>
            <p className="text-xs text-muted-foreground leading-5 mt-2">
              Clear accounts. Strong relationships.
              <br />
              One entry at a time.
            </p>
          </section>
        </aside>
      </div>
      {adding && <CustomerForm onClose={() => setAdding(false)} />}
    </main>
  );
}
