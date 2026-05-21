import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useStore, getWaiterName, fmt12h, fmt12hFull, type Order } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ReprintButton } from "@/components/FoodGrid";
import { ChefHat, Search, Clock } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/kitchen-tickets")({
  component: KitchenTickets,
  head: () => ({ meta: [{ title: "Kitchen Tickets — St. Mary Order" }] }),
});

function KitchenTickets() {
  const orders  = useStore((s) => s.orders);
  const waiters = useStore((s) => s.waiters);
  const [q, setQ] = useState("");
  const { t } = useTranslation();

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return orders;
    return orders.filter((o) => String(o.id).includes(s) || o.itemName.toLowerCase().includes(s));
  }, [orders, q]);

  return (
    <div className="space-y-4 animate-pop">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ChefHat className="h-4 w-4 text-muted-foreground" />
          <div>
            <h2 className="text-sm font-semibold text-foreground">{t("kitchenTickets")}</h2>
            <p className="text-[11px] text-muted-foreground">{t("ticketsTotal", { count: filtered.length })}</p>
          </div>
        </div>

        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("searchByNumOrItem")}
            className="h-9 rounded-lg border-border bg-card pl-9 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card p-12 text-center">
          <ChefHat className="h-10 w-10 text-muted-foreground/20" />
          <p className="text-xs text-muted-foreground">{t("noTicketsYet")}</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((o) => (
            <KitchenCard key={o.createdAt} order={o} name={getWaiterName(o.waiterId, waiters)} />
          ))}
        </div>
      )}
    </div>
  );
}

function KitchenCard({ order, name }: { order: Order; name: string }) {
  const { t } = useTranslation();

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {/* Order header strip */}
      <div className="flex items-center justify-between bg-primary/10 px-4 py-3">
        <div>
          <div className="text-[10px] font-medium uppercase tracking-widest text-primary/60">{t("order")}</div>
          <div className="text-3xl font-bold leading-none text-primary tabular-nums">#{order.id}</div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span className="text-[10px] font-medium">{fmt12hFull(order.createdAt)}</span>
          </div>
          <div className="mt-0.5 text-lg font-bold text-foreground tabular-nums">{fmt12h(order.createdAt)}</div>
        </div>
      </div>

      {/* Item */}
      <div className="p-4">
        <div className="rounded-lg bg-accent p-3">
          <div className="text-[9px] font-medium uppercase tracking-widest text-muted-foreground">{t("item")}</div>
          <div className="mt-0.5 text-xl font-bold text-foreground leading-tight">{order.itemName}</div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <Badge
            className={`rounded text-[10px] font-medium px-2 py-0.5 border-0 ${
              order.waiterId
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            {order.waiterId ? `${name}` : t("unassigned")}
          </Badge>
          <ReprintButton order={order} />
        </div>
      </div>
    </div>
  );
}
