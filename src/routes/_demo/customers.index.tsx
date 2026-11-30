import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Search, Phone, ArrowRight, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLedger } from "@/components/ledger/provider";
import { Avatar } from "@/components/ledger/table";
import { CustomerForm, DeleteDialog } from "@/components/ledger/forms";
import { balance, currency, type Customer } from "@/lib/ledger";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/_demo/customers/")({
  head: () =>
    pageHead(
      "Customers",
      "Manage shop customers, contact details and outstanding balances in your local ledger.",
    ),
  component: Customers,
});
function Customers() {
  const { ledger, t, update } = useLedger();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<Customer | "new" | null>(null);
  const [deleting, setDeleting] = useState<Customer | null>(null);
  const filtered = ledger.customers.filter((c) =>
    `${c.name} ${c.phone}`.toLowerCase().includes(search.toLowerCase()),
  );
  function remove() {
    if (!deleting) return;
    if (
      update({
        ...ledger,
        customers: ledger.customers.filter((c) => c.id !== deleting.id),
        transactions: ledger.transactions.filter((row) => row.customerId !== deleting.id),
      })
    ) {
      toast.success(t("deleted"));
      setDeleting(null);
    }
  }
  return (
    <main className="page">
      <h1 className="page-title">{t("customers")}</h1>
      <p className="page-subtitle">{t("customerSubtitle")}</p>
      <div className="page-tools">
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-3 top-3.5 text-muted-foreground" />
          <Input
            aria-label="Search customers"
            className="field-input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchCustomers")}
          />
        </div>
        <Button size="lg" onClick={() => setForm("new")}>
          <Plus />
          {t("addCustomer")}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        {filtered.length} {t("customers").toLowerCase()}
      </p>
      <div className="customer-grid">
        {filtered.map((c, i) => (
          <article className="panel customer-card" key={c.id}>
            <div className="flex items-center gap-3">
              <Avatar name={c.name} index={i} />
              <div className="min-w-0">
                <h2 className="font-semibold truncate">{c.name}</h2>
                <p className="flex items-center gap-1.5 text-muted-foreground text-xs mt-1.5">
                  <Phone size={12} />
                  {c.phone}
                </p>
              </div>
            </div>
            <div className="border-t border-border mt-5 pt-4">
              <p className="text-xs text-muted-foreground">{t("balance")}</p>
              <p className="text-2xl text-primary font-semibold mt-1">
                {currency(balance(ledger.transactions, c.id))}
              </p>
            </div>
            <div className="flex items-center justify-between mt-4">
              <Button variant="link" asChild className="p-0 text-xs">
                <Link to="/customers/$customerId" params={{ customerId: c.id }}>
                  {t("details")}
                  <ArrowRight />
                </Link>
              </Button>
              <div className="flex">
                <Button
                  variant="ghost"
                  size="icon"
                  title={t("edit")}
                  aria-label={`Edit ${c.name}`}
                  onClick={() => setForm(c)}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title={t("delete")}
                  aria-label={`Delete ${c.name}`}
                  onClick={() => setDeleting(c)}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && <div className="empty-state">{t("noCustomers")}</div>}
      {form && (
        <CustomerForm
          {...(form === "new" ? {} : { customer: form })}
          onClose={() => setForm(null)}
        />
      )}
      {deleting && (
        <DeleteDialog
          onClose={() => setDeleting(null)}
          onConfirm={remove}
          description={`Delete ${deleting.name} and all their transactions? This will permanently change your ledger totals.`}
        />
      )}
    </main>
  );
}
