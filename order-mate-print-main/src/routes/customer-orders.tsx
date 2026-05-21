import { createFileRoute } from "@tanstack/react-router";
import { useStore, actions, fmt12hFull, type Order } from "@/lib/store";
import { FoodGrid, ReprintButton } from "@/components/FoodGrid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, ShoppingCart, UserPlus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/customer-orders")({
  component: CustomerOrders,
  head: () => ({
    meta: [
      { title: "Customer Orders — St. Mary Order" },
      { name: "description", content: "Take walk-in customer orders and assign waiters." },
    ],
  }),
});

function CustomerOrders() {
  const orders    = useStore((s) => s.orders);
  const waiters   = useStore((s) => s.waiters);
  const unassigned = orders.filter((o) => o.source === "customer" && o.waiterId === null);
  const { t } = useTranslation();

  return (
    <div className="space-y-6 animate-pop">

      {/* Order section */}
      <section className="space-y-3">
        <div className="flex items-center gap-2.5">
          <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          <div>
            <h2 className="text-sm font-semibold text-foreground">{t("customerOrder")}</h2>
            <p className="text-[11px] text-muted-foreground">{t("directCounterOrders")}</p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <FoodGrid waiterId={null} source="customer" />
        </div>
      </section>

      {/* Unassigned queue */}
      <section className="space-y-3">
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="h-4 w-4 text-red-400" />
          <h3 className="text-sm font-semibold text-foreground">{t("unassignedOrders")}</h3>
          <Badge variant="destructive" className="rounded font-medium text-[10px]">{unassigned.length}</Badge>
        </div>

        {unassigned.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
            <ShoppingCart className="mx-auto h-8 w-8 text-muted-foreground/20" />
            <p className="mt-2 text-xs text-muted-foreground">{t("noCustomerOrdersYet")}</p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {unassigned.map((o) => <UnassignedCard key={o.createdAt} order={o} waiters={waiters} />)}
          </div>
        )}
      </section>
    </div>
  );
}

function UnassignedCard({ order, waiters }: { order: Order; waiters: any[] }) {
  const [val, setVal] = useState<string>("");
  const { t } = useTranslation();

  return (
    <div className="animate-pop overflow-hidden rounded-xl border border-red-500/20 bg-card">
      {/* Header */}
      <div className="flex items-center gap-3 bg-red-500/5 px-4 py-3 border-b border-red-500/10">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-sm font-bold text-red-400 tabular-nums">
          #{order.id}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-foreground truncate">{order.itemName}</div>
          <div className="text-[10px] text-muted-foreground">{fmt12hFull(order.createdAt)}</div>
        </div>
        <div className="flex flex-col gap-1">
          <Badge variant="destructive" className="rounded text-[9px] font-medium px-1.5">{t("unpaid")}</Badge>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between rounded-lg bg-accent px-3 py-2.5">
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{t("total")}</span>
          <span className="text-lg font-bold text-red-400 tabular-nums">{order.price.toLocaleString()} {t("etb")}</span>
        </div>

        <div className="flex gap-2">
          <Select value={val} onValueChange={setVal}>
            <SelectTrigger className="h-9 flex-1 rounded-lg border-border text-xs font-medium">
              <SelectValue placeholder={t("selectWaiter")} />
            </SelectTrigger>
            <SelectContent className="rounded-lg">
              {waiters.map((w) => (
                <SelectItem key={w.id} value={w.id} className="rounded-md text-xs font-medium">{w.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            disabled={!val}
            className="press h-9 w-9 rounded-lg bg-primary p-0 text-white hover:bg-primary/90"
            onClick={() => actions.assignWaiter(order.id, order.createdAt, val)}
          >
            <UserPlus className="h-4 w-4" />
          </Button>
        </div>

        <ReprintButton order={order} />
      </div>
    </div>
  );
}
