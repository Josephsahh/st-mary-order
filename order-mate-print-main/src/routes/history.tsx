import { createFileRoute } from "@tanstack/react-router";
import { useStore, actions, fmt12hFull, type Order } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReprintButton } from "@/components/FoodGrid";
import { AlertTriangle, History as HistoryIcon, TrendingUp, CheckCircle2, Circle } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/history")({
  component: History,
  head: () => ({
    meta: [
      { title: "Order History — St. Mary Order" },
      { name: "description", content: "All orders grouped by waiter with totals." },
    ],
  }),
});

function History() {
  const orders     = useStore((s) => s.orders);
  const waiters    = useStore((s) => s.waiters);
  const unassigned = orders.filter((o) => o.waiterId === null);
  const { t }      = useTranslation();

  const totalRevenue = orders.reduce((s, o) => s + o.price, 0);

  return (
    <div className="space-y-5 animate-pop">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <HistoryIcon className="h-4 w-4 text-muted-foreground" />
        <div>
          <h2 className="text-sm font-semibold text-foreground">{t("history")}</h2>
          <p className="text-[11px] text-muted-foreground">{t("totalOrdersCount", { count: orders.length })} · {t("revenueAmount", { amount: totalRevenue.toLocaleString() })}</p>
        </div>
      </div>

      {/* Unassigned alert */}
      {unassigned.length > 0 && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
            <h3 className="text-sm font-semibold text-red-400">{t("unassignedOrders")}</h3>
            <Badge variant="destructive" className="rounded font-medium text-[10px]">{unassigned.length}</Badge>
          </div>
          <div className="space-y-1.5">
            {unassigned.map((o) => <OrderRow key={o.createdAt} order={o} />)}
          </div>
        </div>
      )}

      {/* Per-waiter sections */}
      <div className="grid gap-4 lg:grid-cols-2">
        {waiters.map((w) => {
          const list  = orders.filter((o) => o.waiterId === w.id);
          const total = list.reduce((s, o) => s + o.price, 0);
          const paidCount = list.filter((o) => o.paid).length;
          const allPaid = list.length > 0 && paidCount === list.length;

          return (
            <div key={w.id} className="overflow-hidden rounded-xl border border-border bg-card">
              {/* Waiter header */}
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                    {w.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">{w.name}</div>
                    <div className="text-[10px] text-muted-foreground tabular-nums">{list.length} {t("order")}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-[9px] font-medium uppercase tracking-wider text-muted-foreground">
                    <TrendingUp className="h-3 w-3" /> {t("total")}
                  </div>
                  <div className="text-lg font-bold text-primary tabular-nums">{total.toLocaleString()} {t("etb")}</div>
                </div>
              </div>

              {/* Mark All Paid Bar */}
              {list.length > 0 && (
                <div className="flex items-center justify-between gap-2 border-b border-border bg-accent/30 px-4 py-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {t("paidCount", { paid: paidCount, total: list.length })}
                    </span>
                    {allPaid && (
                      <Badge className="rounded border-0 bg-emerald-500/10 text-emerald-400 text-[9px] font-medium">
                        ✓ {t("paid")}
                      </Badge>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => actions.markAllPaidForWaiter(w.id, !allPaid)}
                    className={`h-7 rounded-md text-[10px] font-medium ${
                      allPaid
                        ? "border-red-500/20 text-red-400 hover:bg-red-500/10"
                        : "border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10"
                    }`}
                  >
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                    {allPaid ? t("markAllUnpaid") : t("markAllPaid")}
                  </Button>
                </div>
              )}

              {/* Orders list */}
              <div className="p-3">
                {list.length === 0 ? (
                  <p className="py-4 text-center text-[11px] text-muted-foreground">{t("noOrdersAssignedTo", { name: w.name })}</p>
                ) : (
                  <div className="space-y-1.5">
                    {list.map((o) => <OrderRow key={o.createdAt} order={o} />)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderRow({ order }: { order: Order }) {
  const { t } = useTranslation();
  const sourceBg = order.source === "waiter"
    ? "bg-blue-500/10 text-blue-400"
    : order.source === "assigned"
    ? "bg-emerald-500/10 text-emerald-400"
    : order.waiterId
    ? "bg-amber-500/10 text-amber-400"
    : "bg-red-500/10 text-red-400";

  const sourceLabel = order.source === "waiter"
    ? t("directWaiter")
    : order.source === "assigned"
    ? t("assigned")
    : order.waiterId ? t("customer") : t("unassigned");

  return (
    <div className="flex items-center gap-2.5 rounded-lg p-2.5 transition-colors hover:bg-accent/50">
      {/* Paid toggle */}
      <button
        onClick={() => actions.markPaid(order.id, order.createdAt, !order.paid)}
        className="shrink-0 transition-colors"
        title={order.paid ? t("paid") : t("unpaid")}
      >
        {order.paid ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
        ) : (
          <Circle className="h-5 w-5 text-zinc-500 hover:text-primary" />
        )}
      </button>

      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary tabular-nums">
        #{order.id}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`truncate text-xs font-medium ${order.paid ? "text-foreground" : "text-foreground"}`}>{order.itemName}</span>
          <Badge className={`shrink-0 rounded border-0 text-[8px] font-medium px-1.5 py-0 ${sourceBg}`}>
            {sourceLabel}
          </Badge>
        </div>
        <div className="mt-0.5 text-[10px] text-muted-foreground">{fmt12hFull(order.createdAt)}</div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="text-xs font-semibold text-foreground tabular-nums">{order.price.toLocaleString()} {t("etb")}</span>
        <ReprintButton order={order} />
      </div>
    </div>
  );
}
