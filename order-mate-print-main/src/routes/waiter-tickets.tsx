import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useStore, getWaiterName, fmt12hFull, type Order } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ReprintButton } from "@/components/FoodGrid";
import { Receipt, Search } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/waiter-tickets")({
  component: WaiterTickets,
  head: () => ({ meta: [{ title: "Waiter Tickets — St. Mary Order" }] }),
});

function WaiterTickets() {
  const orders  = useStore((s) => s.orders);
  const waiters = useStore((s) => s.waiters);
  const [q, setQ] = useState("");
  const { t } = useTranslation();

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return orders;
    return orders.filter(
      (o) =>
        String(o.id).includes(s) ||
        o.itemName.toLowerCase().includes(s) ||
        getWaiterName(o.waiterId, waiters).toLowerCase().includes(s),
    );
  }, [orders, waiters, q]);

  return (
    <div className="space-y-4 animate-pop">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Receipt className="h-4 w-4 text-muted-foreground" />
          <div>
            <h2 className="text-sm font-semibold text-foreground">{t("waiterTickets")}</h2>
            <p className="text-[11px] text-muted-foreground">{t("receiptsWithPrices")}</p>
          </div>
        </div>

        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-9 rounded-lg border-border bg-card pl-9 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card p-12 text-center">
          <Receipt className="h-10 w-10 text-muted-foreground/20" />
          <p className="text-xs text-muted-foreground">{t("noTicketsYet")}</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((o) => (
            <WaiterTicketCard key={o.createdAt} order={o} name={getWaiterName(o.waiterId, waiters)} />
          ))}
        </div>
      )}
    </div>
  );
}

function WaiterTicketCard({ order, name }: { order: Order; name: string }) {
  const { t } = useTranslation();
  const unpaid     = order.paid === false;
  const unassigned = !order.waiterId;

  const sourceLabel = order.source === "waiter" ? t("directWaiter") : order.source === "assigned" ? t("assigned") : t("customer");
  const sourceBg    = order.source === "waiter"
    ? "bg-blue-500/10 text-blue-400"
    : order.source === "assigned"
    ? "bg-emerald-500/10 text-emerald-400"
    : "bg-amber-500/10 text-amber-400";

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <div className="text-[9px] font-medium uppercase tracking-widest text-muted-foreground">{t("order")}</div>
          <div className="text-2xl font-bold leading-none text-primary tabular-nums">#{order.id}</div>
        </div>
        <div className="text-right">
          <div className="text-[9px] font-medium uppercase tracking-widest text-muted-foreground">{t("total")}</div>
          <div className="text-xl font-bold text-foreground tabular-nums">{order.price.toLocaleString()} <span className="text-xs font-medium text-muted-foreground">{t("etb")}</span></div>
        </div>
      </div>

      {/* Info rows */}
      <div className="space-y-1.5 p-4">
        <InfoRow label={t("item")}   value={order.itemName} bold />
        <InfoRow label={t("time")}   value={fmt12hFull(order.createdAt)} />
        <InfoRow label={t("waiter")} value={unassigned ? t("unassigned") : name} />
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">{t("source")}</span>
          <Badge className={`rounded border-0 text-[9px] font-medium px-1.5 py-0.5 ${sourceBg}`}>{sourceLabel}</Badge>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-border bg-accent/30 px-4 py-2.5">
        <div className="flex gap-1.5">
          {unpaid     && <Badge variant="destructive" className="rounded text-[9px] font-medium">{t("unpaid")}</Badge>}
          {unassigned && <Badge variant="destructive" className="rounded text-[9px] font-medium">{t("unassigned")}</Badge>}
          {!unpaid && !unassigned && (
            <Badge className="rounded border-0 bg-emerald-500/10 text-emerald-400 text-[9px] font-medium">✓ {t("paid")}</Badge>
          )}
        </div>
        <ReprintButton order={order} />
      </div>
    </div>
  );
}

function InfoRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className={`truncate text-right ${bold ? "font-semibold text-foreground" : "font-medium text-foreground"}`}>{value}</span>
    </div>
  );
}
