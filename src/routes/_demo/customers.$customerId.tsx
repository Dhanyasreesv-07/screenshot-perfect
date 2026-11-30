import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Phone, Plus, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLedger } from "@/components/ledger/provider";
import { TransactionTable, Avatar } from "@/components/ledger/table";
import { CustomerForm, TransactionForm, DeleteDialog } from "@/components/ledger/forms";
import {
  customerTotals,
  currency,
  sortedTransactions,
  canDeleteTransaction,
  type Transaction,
} from "@/lib/ledger";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/_demo/customers/$customerId")({
  head: () =>
    pageHead(
      "Customer ledger",
      "View a customer’s full credit, repayment and cash transaction history with an accurate outstanding balance.",
    ),
  component: CustomerDetails,
});
function CustomerDetails() {
  const { customerId } = Route.useParams();
  const { ledger, t, update } = useLedger();
  const customer = ledger.customers.find((c) => c.id === customerId);
  const [editCustomer, setEditCustomer] = useState(false);
  const [form, setForm] = useState<Transaction | "new" | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  if (!customer)
    return (
      <main className="page">
        <h1 className="page-title">Customer not found</h1>
        <Button asChild variant="link">
          <Link to="/customers">{t("customers")}</Link>
        </Button>
      </main>
    );
  const totals = customerTotals(ledger.transactions, customer.id);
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
      <Button asChild variant="link" className="p-0 mb-5">
        <Link to="/customers">
          <ArrowLeft />
          {t("customers")}
        </Link>
      </Button>
      <div className="flex justify-between items-center gap-4">
        <div className="flex gap-4 items-center">
          <Avatar name={customer.name} />
          <div>
            <h1 className="page-title">{customer.name}</h1>
            <p className="text-muted-foreground text-sm flex items-center gap-2 mt-2">
              <Phone size={14} />
              {customer.phone}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={() => setEditCustomer(true)}>
          <Pencil />
          {t("edit")}
        </Button>
      </div>
      <div className="grid sm:grid-cols-3 gap-5 mt-7">
        {(
          [
            { key: "totalCredit", value: totals.credit },
            { key: "totalRepayment", value: totals.repayment },
            { key: "balance", value: totals.outstanding },
          ] as const
        ).map((s) => (
          <section className="stat-card" key={s.key}>
            <h2 className="text-sm text-muted-foreground">{t(s.key)}</h2>
            <p className="stat-value text-primary">{currency(s.value)}</p>
          </section>
        ))}
      </div>
      <div className="flex justify-between items-center gap-3 mt-9 mb-5">
        <h2 className="section-title">{t("viewHistory")}</h2>
        <Button onClick={() => setForm("new")}>
          <Plus />
          {t("addTransaction")}
        </Button>
      </div>
      <div className="panel">
        <TransactionTable
          items={sortedTransactions(
            ledger.transactions.filter((row) => row.customerId === customer.id),
          )}
          onEdit={setForm}
          onDelete={setDeleting}
        />
      </div>
      {editCustomer && <CustomerForm customer={customer} onClose={() => setEditCustomer(false)} />}
      {form && (
        <TransactionForm
          customerId={customer.id}
          {...(form === "new" ? {} : { transaction: form })}
          onClose={() => setForm(null)}
        />
      )}
      {deleting && <DeleteDialog onClose={() => setDeleting(null)} onConfirm={remove} />}
    </main>
  );
}
