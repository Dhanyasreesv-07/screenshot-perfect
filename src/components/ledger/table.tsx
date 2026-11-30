import { Link } from "@tanstack/react-router";
import { Pencil, Trash2, ArrowUpRight, ArrowDownLeft, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLedger } from "./provider";
import { currency, isToday, type Transaction } from "@/lib/ledger";
export function Avatar({ name, index = 0 }: { name: string; index?: number }) {
  return (
    <span className={`avatar tone-${index % 3}`}>
      {name
        .split(" ")
        .map((s) => s[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
}
export function TypeBadge({ type }: { type: Transaction["type"] }) {
  const { t } = useLedger();
  const Icon = type === "credit" ? ArrowUpRight : type === "repayment" ? ArrowDownLeft : Minus;
  return (
    <span className={`type-badge ${type}`}>
      <Icon size={12} />
      {t(type)}
    </span>
  );
}
export function TransactionTable({
  items,
  onEdit,
  onDelete,
  compact = false,
}: {
  items: Transaction[];
  onEdit?: (t: Transaction) => void;
  onDelete?: (t: Transaction) => void;
  compact?: boolean;
}) {
  const { ledger, t } = useLedger();
  if (!items.length) return <div className="empty-state">{t("empty")}</div>;
  return (
    <div className="table-scroll">
      <table className="ledger-table">
        <thead>
          <tr>
            <th>{t("customer")}</th>
            <th>{t("type")}</th>
            <th className="text-right">{t("amount")}</th>
            <th>{t("date")}</th>
            {!compact && <th>{t("description")}</th>}
            {onEdit && <th>{t("actions")}</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => {
            const c = ledger.customers.find((c) => c.id === item.customerId);
            const d = new Date(item.date);
            return (
              <tr key={item.id}>
                <td>
                  <Link
                    to="/customers/$customerId"
                    params={{ customerId: item.customerId }}
                    className="flex items-center gap-10 hover:text-primary"
                    aria-label={`${t("details")}: ${c?.name}`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={c?.name ?? "?"} index={index} />
                      <span className="font-medium">{c?.name ?? "Deleted customer"}</span>
                    </div>
                  </Link>
                </td>
                <td>
                  <TypeBadge type={item.type} />
                </td>
                <td
                  className={`text-right font-semibold ${item.type === "repayment" ? "text-primary" : ""}`}
                >
                  {item.type === "repayment" ? "-" : ""}
                  {currency(item.amount)}
                </td>
                <td>
                  <div className="text-muted-foreground text-xs">
                    {isToday(item.date)
                      ? t("today")
                      : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </div>
                  <div className="text-muted-foreground text-[11px] mt-1">
                    {d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
                  </div>
                </td>
                {!compact && (
                  <td className="max-w-60 truncate text-muted-foreground" title={item.description}>
                    {item.description || "—"}
                  </td>
                )}
                {onEdit && (
                  <td>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        title={t("edit")}
                        aria-label={`${t("edit")} ${c?.name} ${item.amount}`}
                        onClick={() => onEdit(item)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={t("delete")}
                        aria-label={`${t("delete")} ${c?.name} ${item.amount}`}
                        onClick={() => onDelete?.(item)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
