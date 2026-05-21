import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useStore, fmt12hFull, type Order } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Search, TrendingUp } from "lucide-react";
import { FoodGrid, ReprintButton } from "@/components/FoodGrid";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/waiters/$id")({
  component: WaiterDetail,
  head: ({ params }) => ({
    meta: [
      { title: `Waiter ${params.id} — Meat Order POS` },
      { name: "description", content: "Waiter detail with sales, orders and reprint." },
    ],
  }),
});

function WaiterDetail() {
  const { id }    = Route.useParams();
  const waiter    = useStore((s) => s.waiters.find((w) => w.id === id));
  const orders    = useStore((s) => s.orders.filter((o) => o.waiterId === id));
  const navigate  = useNavigate();
  const { t }     = useTranslation();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return orders;
    return orders.filter(
      (o) => String(o.id).includes(s) || o.itemName.toLowerCase().includes(s) || o.source.toLowerCase().includes(s),
    );
  }, [orders, q]);

  if (!waiter) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">{t("waiterNotFound")}</p>
        <Button onClick={() => navigate({ to: "/waiters" })} className="rounded-2xl">{t("back")}</Button>
      </div>
    );
  }

  const sales   = orders.reduce((s, o) => s + o.price, 0);
  const today   = new Date().toDateString();
  const todays  = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const initials = waiter.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  const stats = [
    { label: t("totalSales"),  value: `${sales.toLocaleString()} ${t("etb")}`,              color: "text-primary" },
    { label: t("totalOrders"), value: orders.length,                                color: "text-foreground" },
    { label: t("ordersToday"), value: todays.length,                                color: "text-foreground" },
    { label: t("todaysSales"), value: `${todays.reduce((s, o) => s + o.price, 0).toLocaleString()} ${t("etb")}`, color: "text-primary" },
  ];

  return (
    <div className="space-y-5 animate-pop">
      {/* Back + Waiter header */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 rounded-2xl border-border shadow-card"
          onClick={() => navigate({ to: "/waiters" })}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div className="relative">
          <Avatar className="h-12 w-12 border-2 border-primary/20 shadow">
            <AvatarFallback className="bg-gradient-primary text-lg font-black text-white">{initials}</AvatarFallback>
          </Avatar>
          <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-success" />
        </div>

        <div className="flex-1">
          <h2 className="text-xl font-black text-foreground">{waiter.name}</h2>
          <p className="text-xs text-muted-foreground">{t("manageStaff")}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl border border-border bg-white p-4 shadow-card">
            <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Order grid */}
      <div className="rounded-3xl border border-border bg-white p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-black text-foreground">{t("newOrder")}</h3>
          <span className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold text-primary">
            <TrendingUp className="h-3 w-3" /> {t("autoPrintOnTap")}
          </span>
        </div>
        <FoodGrid waiterId={waiter.id} source="waiter" />
      </div>

      {/* Order history */}
      <div className="rounded-3xl border border-border bg-white p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-black text-foreground">{t("historyTab")}</h3>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="h-9 rounded-2xl border-border pl-9 text-sm"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{t("noOrdersFound")}</p>
        ) : (
          <div className="space-y-2">
            {filtered.map((o) => <OrderRow key={o.createdAt} order={o} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function OrderRow({ order }: { order: Order }) {
  const { t } = useTranslation();
  const sourceBg = order.source === "waiter"
    ? "bg-blue-100 text-blue-600"
    : order.source === "assigned"
    ? "bg-green-100 text-green-600"
    : "bg-orange-100 text-orange-600";

  const sourceLabel = order.source === "waiter" ? t("directWaiter")
    : order.source === "assigned" ? t("assigned")
    : t("customer");

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-border p-3 transition-colors hover:bg-muted/30">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-primary text-sm font-black text-white">
          #{order.id}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground">{order.itemName}</span>
            <span className="font-black text-primary text-sm">{order.price.toLocaleString()} {t("etb")}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
            <span>{fmt12hFull(order.createdAt)}</span>
            <Badge className={`rounded-full border-0 text-[9px] font-bold px-1.5 py-0 ${sourceBg}`}>
              {sourceLabel}
            </Badge>
          </div>
        </div>
      </div>
      <ReprintButton order={order} />
    </div>
  );
}
