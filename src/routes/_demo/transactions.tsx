import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLedger } from "@/components/ledger/provider";
import { TransactionTable } from "@/components/ledger/table";
import { TransactionForm, DeleteDialog } from "@/components/ledger/forms";
import { sortedTransactions, canDeleteTransaction, type Transaction } from "@/lib/ledger";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/_demo/transactions")({
  head: () =>
    pageHead(
      "Transactions",
      "Search, filter, create and correct credit, cash debit and repayment entries in Shop Ledger.",
    ),
  component: Transactions,
});
function Transactions() {
  const { ledger, t, update } = useLedger();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState<Transaction | "new" | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const filtered = sortedTransactions(ledger.transactions).filter(
    (row) =>
      (filter === "all" || row.type === filter) &&
      `${ledger.customers.find((c) => c.id === row.customerId)?.name ?? ""} ${row.description} ${row.amount}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  function remove() {
    if (!deleting) return;
    if (!canDeleteTransaction(ledger, deleting.id)) {
      toast.error(
        "Deleting this credit would make existing repayments exceed the balance. Edit the repayments first.",
      );
      setDeleting(null);
      return;
    }
    if (
      update({ ...ledger, transactions: ledger.transactions.filter((t) => t.id !== deleting.id) })
    ) {
      toast.success(t("deleted"));
      setDeleting(null);
    }
  }
  return (
    <main className="page">
      <h1 className="page-title">{t("transactions")}</h1>
      <p className="page-subtitle">{t("transactionSubtitle")}</p>
      <div className="page-tools">
        <div className="flex gap-3 flex-wrap">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
            <Input
              className="field-input pl-10"
              aria-label="Search transactions"
              placeholder={t("searchTransactions")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="field-select sm:!w-40"
            aria-label="Filter transaction type"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">{t("allTypes")}</option>
            {(["credit", "debit", "repayment"] as const).map((type) => (
              <option key={type} value={type}>
                {t(type)}
              </option>
            ))}
          </select>
        </div>
        <Button size="lg" onClick={() => setForm("new")}>
          <Plus />
          {t("addTransaction")}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        {filtered.length} {t("entries")}
      </p>
      <div className="panel">
        <TransactionTable items={filtered} onEdit={setForm} onDelete={setDeleting} />
      </div>
      {form && (
        <TransactionForm
          {...(form === "new" ? {} : { transaction: form })}
          onClose={() => setForm(null)}
        />
      )}
      {deleting && <DeleteDialog onClose={() => setDeleting(null)} onConfirm={remove} />}
    </main>
  );
}
