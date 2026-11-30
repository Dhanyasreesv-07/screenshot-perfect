import { describe, it, expect, beforeEach } from "vitest";
import {
  balance,
  customerTotals,
  dashboardTotals,
  demoLogin,
  validateTransaction,
  canDeleteTransaction,
  readLedger,
  persistLedger,
  STORAGE_KEY,
  SESSION_KEY,
  seedLedger,
  type Ledger,
  type Transaction,
} from "./ledger";
import { parseVoice } from "./voice";
const credit: Transaction = {
  id: "c1",
  customerId: "c",
  amount: 500,
  type: "credit",
  description: "Groceries",
  date: "2026-11-30T10:00:00Z",
};
const base: Ledger = {
  version: 1,
  customers: [{ id: "c", name: "Rajesh Kumar", phone: "9876543211" }],
  transactions: [credit],
};
describe("ledger business rules", () => {
  it("credit of 500 increases outstanding to 500", () => expect(balance([credit], "c")).toBe(500));
  it("cash debit of 250 does not increase outstanding credit", () =>
    expect(balance([credit, { ...credit, id: "d", type: "debit", amount: 250 }], "c")).toBe(500));
  it("repayment of 200 reduces a 500 balance to 300", () =>
    expect(balance([credit, { ...credit, id: "r", type: "repayment", amount: 200 }], "c")).toBe(
      300,
    ));
  it("editing credit from 500 to 700 recalculates outstanding after 200 repayment", () =>
    expect(
      balance([
        { ...credit, amount: 700 },
        { ...credit, id: "r", type: "repayment", amount: 200 },
      ]),
    ).toBe(500));
  it("deleting a 200 repayment restores the credit balance", () => {
    const rows = [credit, { ...credit, id: "r", type: "repayment" as const, amount: 200 }];
    expect(balance(rows.filter((r) => r.id !== "r"))).toBe(500);
  });
  it("customer totals exclude other customers and cash sales", () =>
    expect(
      customerTotals(
        [
          credit,
          { ...credit, customerId: "other", amount: 1000 },
          { ...credit, id: "r", type: "repayment", amount: 200 },
          { ...credit, id: "d", type: "debit", amount: 250 },
        ],
        "c",
      ),
    ).toEqual({ credit: 500, repayment: 200, outstanding: 300 }));
  it("dashboard counts todays entries and repayment collections from saved data", () => {
    const now = new Date("2026-11-30T15:00:00Z");
    const result = dashboardTotals(
      {
        ...base,
        transactions: [
          credit,
          { ...credit, id: "r", type: "repayment", amount: 200 },
          { ...credit, id: "d", type: "debit", amount: 250 },
        ],
      },
      now,
    );
    expect(result).toEqual({ customers: 1, outstanding: 300, todayCount: 3, collections: 200 });
  });
  it("demo login accepts exactly the documented phone and 4 digit PIN", () => {
    expect(demoLogin("9876543210", "1234")).toBe(true);
    expect(demoLogin("9876543210", "0000")).toBe(false);
    expect(demoLogin("9876543211", "1234")).toBe(false);
  });
  it("rejects a repayment greater than outstanding credit", () =>
    expect(validateTransaction({ ...credit, type: "repayment", amount: 501 }, base)).toContain(
      "cannot exceed",
    ));
  it("does not permit editing a credit below already repaid amount", () =>
    expect(
      validateTransaction(
        { ...credit, amount: 100 },
        { ...base, transactions: [credit, { ...credit, id: "r", amount: 200, type: "repayment" }] },
        "c1",
      ),
    ).toContain("cannot exceed"));
  it("blocks deletion of credit backing an existing repayment", () =>
    expect(
      canDeleteTransaction(
        { ...base, transactions: [credit, { ...credit, id: "r", type: "repayment", amount: 200 }] },
        "c1",
      ),
    ).toBe(false));
  it("requires a positive amount and a known customer", () => {
    expect(validateTransaction({ ...credit, amount: 0 }, base)).not.toBe("");
    expect(validateTransaction({ ...credit, customerId: "unknown" }, base)).not.toBe("");
  });
});
describe("amount precision", () => {
  it("accepts exact paisa amounts including 0.29 and rejects fractions of a paisa", () => {
    expect(validateTransaction({ ...credit, amount: 0.29 }, base)).toBe("");
    expect(validateTransaction({ ...credit, amount: 0.291 }, base)).not.toBe("");
  });
});
describe("persistent data", () => {
  beforeEach(() => localStorage.clear());
  it("persists customers and transactions across reads", () => {
    persistLedger(base);
    expect(readLedger()).toEqual(base);
  });
  it("seeds the ledger once and preserves an intentionally empty ledger", () => {
    expect(readLedger().customers.length).toBeGreaterThan(0);
    persistLedger({ version: 1, customers: [], transactions: [] });
    expect(readLedger().customers).toEqual([]);
  });
  it("never silently overwrites corrupt saved data", () => {
    localStorage.setItem(STORAGE_KEY, "broken");
    expect(() => readLedger()).toThrow();
    expect(localStorage.getItem(STORAGE_KEY)).toBe("broken");
  });
});
describe("voice is a proposal, never a saved transaction", () => {
  it("parses English credit customer, 500 rupees and description without writing storage", () => {
    localStorage.clear();
    const result = parseVoice(
      "Rajesh bought groceries worth 500 rupees on credit.",
      base.customers,
    );
    expect(result.customerId).toBe("c");
    expect(result.amount).toBe(500);
    expect(result.type).toBe("credit");
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
  it("parses Tamil credit example", () => {
    const result = parseVoice("ராஜேஷ் 500 ரூபாய்க்கு கடன் வாங்கினார்.", base.customers);
    expect(result.customerId).toBe("c");
    expect(result.amount).toBe(500);
    expect(result.type).toBe("credit");
  });
  it("parses Hindi credit example and native numerals", () => {
    const result = parseVoice("राजेश ने ५०० रुपये का सामान उधार लिया।", base.customers);
    expect(result.customerId).toBe("c");
    expect(result.amount).toBe(500);
    expect(result.type).toBe("credit");
  });
  it("parses Telugu and Malayalam credit examples", () => {
    expect(parseVoice("రాజేష్ 500 అప్పు", base.customers).type).toBe("credit");
    expect(parseVoice("രാജേഷ് 500 കടം", base.customers).type).toBe("credit");
  });
  it("parses a spoken English amount", () =>
    expect(
      parseVoice("Rajesh bought groceries worth five hundred rupees on credit", base.customers)
        .amount,
    ).toBe(500));
  it("requires correction when customer or type is uncertain", () => {
    expect(parseVoice("Someone bought 500 rupees", base.customers).needsCorrection).toBe(true);
    expect(parseVoice("Rajesh 500", base.customers).type).toBeUndefined();
  });
  it("does not choose a customer when two customers share the spoken first name", () =>
    expect(
      parseVoice("Rajesh 500 on credit", [
        ...base.customers,
        { id: "c2", name: "Rajesh Singh", phone: "9876543212" },
      ]).customerId,
    ).toBe(""));
});
