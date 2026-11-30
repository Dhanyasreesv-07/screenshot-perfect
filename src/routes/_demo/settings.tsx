import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Globe, Check, Store, UserRound, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLedger } from "@/components/ledger/provider";
import { languages } from "@/lib/i18n";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/_demo/settings")({
  head: () =>
    pageHead(
      "Settings",
      "Choose your Shop Ledger language and save shop owner profile details on this device.",
    ),
  component: Settings,
});
function Settings() {
  const { language, setLanguage, t } = useLedger();
  const [owner, setOwner] = useState("Shopkeeper");
  const [shop, setShop] = useState("Sri Lakshmi Stores");
  useEffect(() => {
    try {
      const raw = localStorage.getItem("shop-ledger-profile");
      if (raw) {
        const p = JSON.parse(raw) as { owner?: string; shop?: string };
        setOwner(p.owner ?? "Shopkeeper");
        setShop(p.shop ?? "Sri Lakshmi Stores");
      }
    } catch {
      toast.error("Could not open the saved profile.");
    }
  }, []);
  function save(e: FormEvent) {
    e.preventDefault();
    if (!owner.trim() || !shop.trim()) {
      toast.error("Enter both the owner name and shop name.");
      return;
    }
    try {
      localStorage.setItem(
        "shop-ledger-profile",
        JSON.stringify({ owner: owner.trim(), shop: shop.trim() }),
      );
      window.dispatchEvent(new Event("shop-profile"));
      toast.success("Shop profile saved");
    } catch {
      toast.error("Your profile was not saved. Check browser storage.");
    }
  }
  return (
    <main className="page">
      <h1 className="page-title">{t("settings")}</h1>
      <p className="page-subtitle">{t("settingsSubtitle")}</p>
      <section className="mt-9 max-w-3xl">
        <h2 className="section-title flex items-center gap-2">
          <Globe size={20} className="text-primary" />
          {t("chooseLanguage")}
        </h2>
        <div className="grid sm:grid-cols-2 gap-3 mt-5">
          {languages.map((l) => (
            <Button
              key={l.id}
              variant={language === l.id ? "secondary" : "outline"}
              className="h-20 justify-between text-left px-5"
              onClick={() => setLanguage(l.id)}
              aria-pressed={language === l.id}
            >
              <span>
                <span className="block text-lg">{l.native}</span>
                <span className="text-muted-foreground text-xs font-normal">{l.name}</span>
              </span>
              {language === l.id && <Check size={20} />}
            </Button>
          ))}
        </div>
      </section>
      <section className="max-w-3xl mt-10 border-t border-border pt-7">
        <h2 className="section-title flex items-center gap-2">
          <Store size={20} className="text-primary" />
          Shop profile
        </h2>
        <form onSubmit={save} className="mt-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="field">
              <label className="field-label" htmlFor="profile-owner">
                Owner name
              </label>
              <div className="relative">
                <UserRound size={17} className="absolute left-3 top-3.5 text-muted-foreground" />
                <Input
                  id="profile-owner"
                  className="field-input pl-10"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  required
                  maxLength={80}
                />
              </div>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="profile-shop">
                Shop name
              </label>
              <Input
                id="profile-shop"
                className="field-input"
                value={shop}
                onChange={(e) => setShop(e.target.value)}
                required
                maxLength={80}
              />
            </div>
          </div>
          <Button type="submit" size="lg">
            <Save />
            {t("save")}
          </Button>
        </form>
      </section>
      <section className="max-w-3xl mt-10 border-t border-border pt-7">
        <h2 className="section-title flex items-center gap-2">
          <ShieldCheck size={20} className="text-primary" />
          Your data stays with you
        </h2>
        <p className="text-muted-foreground text-sm leading-7 mt-3">
<p className="text-muted-foreground text-sm leading-7 mt-3">
          This is a demo, not secure production authentication. Customer records,
          transactions, your profile, and language are saved in this browser. Clearing browser data
          removes them. Other devices do not share this ledger.
        </p>
        <p className="text-muted-foreground text-xs mt-3">SHOP LEDGER · Version 1.0 · Local demo</p>
      </section>
    </main>
  );
}
