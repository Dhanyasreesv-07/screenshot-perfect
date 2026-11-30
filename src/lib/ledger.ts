export type TransactionType = "credit" | "debit" | "repayment";
export interface Customer {
  id: string;
  name: string;
  phone: string;
}
export interface Transaction {
  id: string;
  customerId: string;
  amount: number;
  type: TransactionType;
  description: string;
  date: string;
}
export interface Ledger {
  version: 1;
  customers: Customer[];
  transactions: Transaction[];
}
export const STORAGE_KEY = "shop-ledger-v1";
export const SESSION_KEY = "shop-ledger-demo-session";
export const DEMO_PHONE = "9876543210";
export const DEMO_PIN = "1234";
export const currency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
export function balance(transactions: Transaction[], customerId?: string): number {
  return (
    Math.round(
      transactions
        .filter((t) => !customerId || t.customerId === customerId)
        .reduce(
          (sum, t) =>
            sum + (t.type === "credit" ? t.amount : t.type === "repayment" ? -t.amount : 0),
          0,
        ) * 100,
    ) / 100
  );
}
export function customerTotals(transactions: Transaction[], customerId: string) {
  const own = transactions.filter((t) => t.customerId === customerId);
  return {
    credit: own.filter((t) => t.type === "credit").reduce((s, t) => s + t.amount, 0),
    repayment: own.filter((t) => t.type === "repayment").reduce((s, t) => s + t.amount, 0),
    outstanding: balance(own),
  };
}
export function isToday(date: string, now = new Date()) {
  return new Date(date).toDateString() === now.toDateString();
}
export function dashboardTotals(ledger: Ledger, now = new Date()) {
  const today = ledger.transactions.filter((t) => isToday(t.date, now));
  return {
    customers: ledger.customers.length,
    outstanding: ledger.customers.reduce(
      (sum, c) => sum + Math.max(0, balance(ledger.transactions, c.id)),
      0,
    ),
    todayCount: today.length,
    collections: today.filter((t) => t.type === "repayment").reduce((s, t) => s + t.amount, 0),
  };
}
export function demoLogin(phone: string, pin: string) {
  return phone === DEMO_PHONE && pin === DEMO_PIN;
}
export function validateCustomer(customer: Pick<Customer, "name" | "phone">) {
  if (!customer.name.trim()) return "Enter a customer name.";
  if (!/^[6-9]\d{9}$/.test(customer.phone)) return "Enter a valid 10-digit Indian mobile number.";
  return "";
}
export function validateTransaction(t: Omit<Transaction, "id">, ledger: Ledger, editId?: string) {
  if (!ledger.customers.some((c) => c.id === t.customerId)) return "Select a customer.";
  if (
    !Number.isFinite(t.amount) ||
    t.amount <= 0 ||
    t.amount > 10000000 ||
    Math.abs(Math.round(t.amount * 100) - t.amount * 100) > 0.000001
  )
    return "Enter a positive amount with at most two decimal places (up to ₹1 crore).";
  if (!["credit", "debit", "repayment"].includes(t.type)) return "Select a transaction type.";
  if (!t.date || !Number.isFinite(new Date(t.date).getTime()))
    return "Enter a valid date and time.";
  // Recompute the entire ledger: changing an earlier credit must not invalidate an existing repayment.
  const next = [
    ...ledger.transactions.filter((row) => row.id !== editId),
    { ...t, id: editId ?? "new" },
  ];
  if (ledger.customers.some((c) => balance(next, c.id) < 0))
    return "Repayment cannot exceed the customer’s outstanding credit. Check the amount and existing repayments.";
  return "";
}
export function canDeleteTransaction(ledger: Ledger, id: string) {
  return ledger.customers.every(
    (c) =>
      balance(
        ledger.transactions.filter((t) => t.id !== id),
        c.id,
      ) >= 0,
  );
}
export function seedLedger(now = new Date()): Ledger {
  const date = (days: number, hour: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    d.setHours(hour, 20, 0, 0);
    return d.toISOString();
  };
  const customers: Customer[] = [
    { id: "rajesh", name: "Rajesh Kumar", phone: "9876543211" },
    { id: "lakshmi", name: "Lakshmi Devi", phone: "9876543212" },
    { id: "suresh", name: "Suresh Patel", phone: "9876543213" },
    { id: "priya", name: "Priya Sharma", phone: "9876543214" },
    { id: "mohammed", name: "Mohammed Ali", phone: "9876543215" },
    { id: "anita", name: "Anita Rao", phone: "9876543216" },
  ];
  return {
    version: 1,
    customers,
    transactions: [
      {
        id: "t1",
        customerId: "rajesh",
        amount: 1800,
        type: "credit",
        description: "Monthly groceries",
        date: date(3, 10),
      },
      {
        id: "t2",
        customerId: "lakshmi",
        amount: 1250,
        type: "credit",
        description: "Rice, oil and essentials",
        date: date(2, 9),
      },
      {
        id: "t3",
        customerId: "suresh",
        amount: 920,
        type: "credit",
        description: "Household supplies",
        date: date(2, 11),
      },
      {
        id: "t4",
        customerId: "priya",
        amount: 1450,
        type: "credit",
        description: "Groceries and toiletries",
        date: date(1, 10),
      },
      {
        id: "t5",
        customerId: "mohammed",
        amount: 680,
        type: "credit",
        description: "Wheat flour and cooking oil",
        date: date(1, 12),
      },
      {
        id: "t6",
        customerId: "anita",
        amount: 850,
        type: "credit",
        description: "Weekly groceries",
        date: date(1, 14),
      },
      {
        id: "t7",
        customerId: "rajesh",
        amount: 500,
        type: "credit",
        description: "Groceries",
        date: date(0, 9),
      },
      {
        id: "t8",
        customerId: "lakshmi",
        amount: 300,
        type: "repayment",
        description: "Partial payment received",
        date: date(0, 10),
      },
      {
        id: "t9",
        customerId: "suresh",
        amount: 250,
        type: "debit",
        description: "Cash purchase — daily essentials",
        date: date(0, 11),
      },
      {
        id: "t10",
        customerId: "priya",
        amount: 200,
        type: "credit",
        description: "Milk, bread and eggs",
        date: date(0, 12),
      },
      {
        id: "t11",
        customerId: "rajesh",
        amount: 1000,
        type: "repayment",
        description: "Payment received",
        date: date(0, 13),
      },
    ],
  };
}
export function readLedger(): Ledger {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = seedLedger();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  const parsed: unknown = JSON.parse(raw);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("version" in parsed) ||
    parsed.version !== 1 ||
    !("customers" in parsed) ||
    !Array.isArray(parsed.customers) ||
    !("transactions" in parsed) ||
    !Array.isArray(parsed.transactions)
  )
    throw new Error("Saved ledger could not be opened. Existing data has not been overwritten.");
  const value = parsed as Ledger;
  if (
    value.customers.some(
      (c) =>
        !c || typeof c.id !== "string" || typeof c.name !== "string" || typeof c.phone !== "string",
    ) ||
    value.transactions.some(
      (t) =>
        !t ||
        typeof t.id !== "string" ||
        !value.customers.some((c) => c.id === t.customerId) ||
        !Number.isFinite(t.amount) ||
        t.amount <= 0 ||
        !["credit", "debit", "repayment"].includes(t.type) ||
        !Number.isFinite(new Date(t.date).getTime()),
    )
  )
    throw new Error(
      "Saved ledger contains invalid records. Existing data has not been overwritten.",
    );
  return value;
}
export function persistLedger(ledger: Ledger) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger));
}
export const sortedTransactions = (items: Transaction[]) =>
  [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
export const localDateInput = (iso = new Date().toISOString()) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
