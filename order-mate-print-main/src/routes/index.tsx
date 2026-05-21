import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore, fmt12h, type Order } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { LayoutDashboard, Users, ShoppingCart, Receipt, TrendingUp, AlertTriangle, ArrowRight, ChefHat, Clock } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/")(  {
  component: Dashboard,
  head: () => ({
    meta: [
      { title: "Dashboard — St. Mary Order" },
      { name: "description", content: "Live POS overview: today's sales, orders, waiters and unassigned tickets." },
    ],
  }),
});

function Dashboard() {
  const orders  = useStore((s) => s.orders);
  const waiters = useStore((s) => s.waiters);
  const { t }   = useTranslation();
  
  const today   = new Date().toDateString();
  const todays  = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const sales   = todays.reduce((s, o) => s + o.price, 0);
  const unassigned = orders.filter((o) => !o.waiterId);

  const stats = [
    {
      label: t("todaysSales"),
      value: `${sales.toLocaleString()} ${t("etb")}`,
      icon: TrendingUp,
      to: "/history",
      color: "bg-emerald-500/10 text-emerald-400",
      accent: "text-emerald-400",
    },
    {
      label: t("ordersToday"),
      value: todays.length,
      icon: Receipt,
      to: "/history",
      color: "bg-blue-500/10 text-blue-400",
      accent: "text-blue-400",
    },
    {
      label: t("activeWaiters"),
      value: waiters.filter((w) => w.active).length,
      icon: Users,
      to: "/waiters",
      color: "bg-violet-500/10 text-violet-400",
      accent: "text-violet-400",
    },
    {
      label: t("unassigned"),
      value: unassigned.length,
      icon: AlertTriangle,
      to: "/customer-orders",
      color: unassigned.length > 0 ? "bg-red-500/10 text-red-400" : "bg-zinc-500/10 text-zinc-500",
      accent: unassigned.length > 0 ? "text-red-400" : "text-zinc-500",
    },
  ];

  const quickLinks = [
    { to: "/waiters",          label: t("takeWaiterOrder"), icon: Users,        color: "text-emerald-400" },
    { to: "/customer-orders",  label: t("customerOrder"),   icon: ShoppingCart, color: "text-blue-400"  },
    { to: "/kitchen-tickets",  label: t("kitchenTickets"),  icon: ChefHat,      color: "text-amber-400" },
    { to: "/printer-settings", label: t("printerSettings"), icon: Receipt,      color: "text-violet-400" },
  ];

  return (
    <div className="space-y-5 animate-pop">

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            to={s.to as any}
            className="press group flex flex-col gap-2 sm:gap-3 rounded-xl border border-border bg-card p-3 sm:p-4 transition-all duration-150 hover:border-primary/30"
          >
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${s.color}`}>
              <s.icon className="h-4 w-4" />
            </div>
            <div>
              <div className={`text-2xl font-bold tabular-nums ${s.accent}`}>{s.value}</div>
              <div className="mt-0.5 text-[11px] font-medium text-muted-foreground">{s.label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Latest Orders */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              <h3 className="text-sm font-semibold text-foreground">{t("latestOrders")}</h3>
            </div>
            <Link to="/history" className="flex items-center gap-1 text-[11px] font-medium text-primary hover:underline">
              {t("viewAll")} <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <Receipt className="h-10 w-10 text-muted-foreground/20" />
              <p className="text-xs text-muted-foreground">{t("noOrdersYetSelectWaiter")}</p>
              <Link to="/waiters" className="text-xs font-medium text-primary hover:underline">{t("goToWaiters")}</Link>
            </div>
          ) : (
            <div className="space-y-1.5">
              {orders.slice(0, 8).map((o) => (
                <OrderRow key={o.createdAt} order={o} waiterName={waiters.find((w) => w.id === o.waiterId)?.name ?? t("unassigned")} />
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 text-sm font-semibold text-foreground">{t("quickActions")}</h3>
          <div className="space-y-1.5">
            {quickLinks.map((q) => (
              <Link
                key={q.to}
                to={q.to as any}
                className="press flex items-center gap-3 rounded-lg border border-border p-3 text-sm font-medium transition-all hover:border-primary/30 hover:bg-accent"
              >
                <q.icon className={`h-4 w-4 ${q.color}`} />
                <span className="flex-1 text-foreground">{q.label}</span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </Link>
            ))}
          </div>

          {unassigned.length > 0 && (
            <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/5 p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-red-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                {t("unassignedOrdersCount", { count: unassigned.length })}
              </div>
              <Link to="/customer-orders" className="mt-1 block text-[11px] font-medium text-red-400/70 hover:text-red-400 hover:underline">
                {t("assignNow")}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function OrderRow({ order, waiterName }: { order: Order; waiterName: string }) {
  const { t } = useTranslation();
  
  const sourceLabel = order.source === "waiter" ? t("directWaiter") : order.source === "assigned" ? t("assigned") : t("customer");
  const sourceColor = order.source === "waiter"
    ? "bg-blue-500/10 text-blue-400"
    : order.source === "assigned"
    ? "bg-emerald-500/10 text-emerald-400"
    : "bg-amber-500/10 text-amber-400";

  return (
    <div className="flex items-center gap-3 rounded-lg p-2.5 transition-colors hover:bg-accent/50">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary tabular-nums">
        #{order.id}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground">{order.itemName}</span>
          <Badge className={`shrink-0 rounded text-[9px] font-medium px-1.5 py-0 border-0 ${sourceColor}`}>
            {sourceLabel}
          </Badge>
        </div>
        <div className="mt-0.5 text-[11px] text-muted-foreground">
          {fmt12h(order.createdAt)} · {waiterName}
        </div>
      </div>
      <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums">{order.price.toLocaleString()} {t("etb")}</span>
    </div>
  );
}
