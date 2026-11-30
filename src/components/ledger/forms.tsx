import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useLedger } from "./provider";
import {
  validateCustomer,
  validateTransaction,
  localDateInput,
  type Customer,
  type Transaction,
  type TransactionType,
} from "@/lib/ledger";
import type { parseVoice } from "@/lib/voice";
import { Check, UserPlus } from "lucide-react";
export function CustomerForm({ customer, onClose }: { customer?: Customer; onClose: () => void }) {
  const { ledger, update, t } = useLedger();
  const [name, setName] = useState(customer?.name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [error, setError] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    const data = { id: customer?.id ?? crypto.randomUUID(), name: name.trim(), phone };
    const problem = validateCustomer(data);
    if (problem) {
      setError(problem);
      return;
    }
    if (ledger.customers.some((c) => c.id !== data.id && c.phone === phone)) {
      setError("A customer with this phone number already exists.");
      return;
    }
    const customers = customer
      ? ledger.customers.map((c) => (c.id === customer.id ? data : c))
      : [...ledger.customers, data];
    if (update({ ...ledger, customers })) {
      toast.success(t("customerSaved"));
      onClose();
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>{customer ? t("edit") : t("addCustomer")}</DialogTitle>
        <DialogDescription>{t("customerSubtitle")}</DialogDescription>
        <form onSubmit={submit}>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <div className="field">
            <label className="field-label" htmlFor="customer-name">
              {t("name")}
            </label>
            <Input
              id="customer-name"
              className="field-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              autoFocus
              required
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="customer-phone">
              {t("phone")}
            </label>
            <Input
              id="customer-phone"
              className="field-input"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              maxLength={10}
              required
              placeholder="10-digit mobile number"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" size="lg" onClick={onClose}>
              {t("cancel")}
            </Button>
            <Button size="lg" type="submit">
              <UserPlus />
              {t("save")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function TransactionForm({
  transaction,
  initial,
  customerId,
  onClose,
  onSaved,
  voice = false,
}: {
  transaction?: Transaction;
  initial?: ReturnType<typeof parseVoice>;
  customerId?: string;
  onClose: () => void;
  onSaved?: () => void;
  voice?: boolean;
}) {
  const { ledger, update, t } = useLedger();
  const [customer, setCustomer] = useState(
    transaction?.customerId ?? initial?.customerId ?? customerId ?? "",
  );
  const [amount, setAmount] = useState(
    transaction ? String(transaction.amount) : initial?.amount ? String(initial.amount) : "",
  );
  const [type, setType] = useState<TransactionType | "">(transaction?.type ?? initial?.type ?? "");
  const [description, setDescription] = useState(
    transaction?.description ?? initial?.description ?? "",
  );
  const [date, setDate] = useState(localDateInput(transaction?.date));
  const [error, setError] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!type) {
      setError("Choose credit, cash debit, or repayment.");
      return;
    }
    const parsedDate = new Date(date);
    if (!Number.isFinite(parsedDate.getTime())) {
      setError("Enter a valid date and time.");
      return;
    }
    const data = {
      id: transaction?.id ?? crypto.randomUUID(),
      customerId: customer,
      amount: Number(amount),
      type,
      description: description.trim(),
      date: parsedDate.toISOString(),
    };
    const problem = validateTransaction(data, ledger, transaction?.id);
    if (problem) {
      setError(problem);
      return;
    }
    const transactions = transaction
      ? ledger.transactions.map((row) => (row.id === transaction.id ? data : row))
      : [...ledger.transactions, data];
    if (update({ ...ledger, transactions })) {
      toast.success(t("transactionSaved"));
      onSaved?.();
      if (!voice) onClose();
    }
  }
  const content = (
    <form onSubmit={submit}>
      {initial?.needsCorrection && (
        <p className="form-error">
          Please select or correct the customer, amount, and type before saving.
        </p>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <div className="field">
        <label className="field-label" htmlFor="entry-customer">
          {t("customer")}
        </label>
        <select
          id="entry-customer"
          className="field-select"
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          required
        >
          <option value="">Select a customer</option>
          {ledger.customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="field">
          <label className="field-label" htmlFor="entry-amount">
            {t("amount")} (₹)
          </label>
          <Input
            id="entry-amount"
            className="field-input"
            type="number"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            max="10000000"
            required
            placeholder="0.00"
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="entry-type">
            {t("type")}
          </label>
          <select
            id="entry-type"
            className="field-select"
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
            required
          >
            <option value="">Select type</option>
            <option value="credit">{t("credit")}</option>
            <option value="debit">{t("debit")}</option>
            <option value="repayment">{t("repayment")}</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label className="field-label" htmlFor="entry-description">
          {t("description")}
        </label>
        <Input
          id="entry-description"
          className="field-input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          placeholder="e.g. Rice, milk and daily groceries"
        />
      </div>
      <div className="field">
        <label className="field-label" htmlFor="entry-date">
          {t("date")}
        </label>
        <Input
          id="entry-date"
          className="field-input"
          type="datetime-local"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" size="lg" onClick={onClose}>
          {t("cancel")}
        </Button>
        <Button type="submit" size="lg">
          <Check />
          {voice ? t("confirmSave") : t("save")}
        </Button>
      </div>
    </form>
  );
  if (voice) return content;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>{transaction ? t("edit") : t("addTransaction")}</DialogTitle>
        <DialogDescription>{t("transactionSubtitle")}</DialogDescription>
        {content}
      </DialogContent>
    </Dialog>
  );
}
export function DeleteDialog({
  onClose,
  onConfirm,
  description,
}: {
  onClose: () => void;
  onConfirm: () => void;
  description?: string;
}) {
  const { t } = useLedger();
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>{t("confirmDelete")}</DialogTitle>
        <DialogDescription>{description ?? t("deleteWarning")}</DialogDescription>
        <div className="flex justify-end gap-3">
          <Button variant="outline" size="lg" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button variant="destructive" size="lg" onClick={onConfirm}>
            {t("delete")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
