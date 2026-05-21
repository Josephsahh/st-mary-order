import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, actions, fmt12hFull } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Pencil, Plus, Trash2, Users, X, TrendingUp, History, Zap } from "lucide-react";
import { FoodGrid, ReprintButton } from "@/components/FoodGrid";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/waiters")({
  component: WaitersPage,
  head: () => ({
    meta: [
      { title: "Waiters — St. Mary Order" },
      { name: "description", content: "Manage waiters, view sales and active orders." },
    ],
  }),
});

function WaitersPage() {
  const waiters = useStore((s) => s.waiters);
  const orders  = useStore((s) => s.orders);
  const { t }   = useTranslation();
  const [open, setOpen]         = useState(false);
  const [name, setName]         = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);

  const selectedWaiter = waiters.find((w) => w.id === selectedId);

  const handleSelect = (id: string) => {
    setLoading(true);
    setSelectedId(id);
    setTimeout(() => setLoading(false), 200);
  };

  const waiterOrders = orders.filter((o) => o.waiterId === selectedId);
  const totalSales   = waiterOrders.reduce((s, o) => s + o.price, 0);
  const todayOrders  = waiterOrders.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString());

  return (
    <div className="flex flex-col md:flex-row h-auto md:h-[calc(100vh-4.5rem)] gap-3 md:gap-4 overflow-hidden animate-pop">

      {/* ── LEFT: Waiter List ─────────────────────────────── */}
      <div className={cn(
        "flex flex-col gap-3 overflow-hidden transition-all duration-200",
        selectedId ? "shrink-0 md:w-64" : "flex-1",
      )}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <h2 className="text-sm font-semibold text-foreground">{t("waiters")}</h2>
              <p className="text-[11px] text-muted-foreground">{t("selectWaiterToView")}</p>
            </div>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="press h-8 rounded-lg bg-primary px-3 text-xs font-medium text-white hover:bg-primary/90">
                <Plus className="mr-1 h-3.5 w-3.5" /> {t("addWaiter")}
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-xl">
              <DialogHeader><DialogTitle>{t("newWaiter")}</DialogTitle></DialogHeader>
              <Input placeholder={t("waiterName")} value={name} onChange={(e) => setName(e.target.value)} autoFocus className="h-10 rounded-lg" />
              <DialogFooter>
                <Button className="rounded-lg bg-primary text-white hover:bg-primary/90" onClick={() => {
                  if (name.trim()) { actions.addWaiter(name.trim()); setName(""); setOpen(false); }
                }}>{t("addWaiter")}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Waiter Cards */}
        <div className={cn(
          "grid gap-2 overflow-y-auto pr-1 pb-4",
          selectedId
            ? "grid-cols-2 sm:grid-cols-1 md:grid-cols-1"
            : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
        )}>
          {waiters.map((w) => {
            const wOrders = orders.filter((o) => o.waiterId === w.id);
            const wSales  = wOrders.reduce((s, o) => s + o.price, 0);
            return (
              <WaiterCard
                key={w.id}
                id={w.id}
                name={w.name}
                active={w.active}
                count={wOrders.length}
                sales={wSales}
                isSelected={selectedId === w.id}
                compact={!!selectedId}
                onSelect={() => handleSelect(w.id)}
              />
            );
          })}
          {waiters.length === 0 && (
            <div className="col-span-full py-10 text-center text-xs text-muted-foreground">
              {t("noWaitersAdded")}
            </div>
          )}
        </div>
      </div>

      {/* ── RIGHT: Order Panel ────────────────────────────── */}
      {selectedId && (
        <div className="flex flex-1 flex-col gap-3 overflow-hidden animate-slide-right min-w-0">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : (
            <>
              {/* Waiter header card */}
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                <div className="relative">
                  <Avatar className="h-10 w-10 border border-border">
                    <AvatarFallback className="bg-primary/10 text-sm font-bold text-primary">
                      {selectedWaiter?.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className={cn("absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card", selectedWaiter?.active ? "bg-emerald-400" : "bg-zinc-500")} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground">{selectedWaiter?.name}</h3>
                    <Badge className={cn("border-0 text-[9px] font-medium rounded", selectedWaiter?.active ? "bg-emerald-500/10 text-emerald-400" : "bg-zinc-500/10 text-zinc-400")}>
                      {selectedWaiter?.active ? t("active") : t("inactive")}
                    </Badge>
                  </div>
                  <div className="mt-0.5 flex gap-4 text-[11px] text-muted-foreground">
                    <span><span className="font-semibold text-foreground">{waiterOrders.length}</span> {t("totalOrders").toLowerCase()}</span>
                    <span><span className="font-semibold text-primary">{totalSales.toLocaleString()}</span> {t("etb")}</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedId(null)} className="rounded-lg text-muted-foreground hover:text-foreground h-8 w-8">
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex flex-col lg:flex-row flex-1 gap-3 overflow-hidden">
                {/* Food Grid */}
                <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded-xl border border-border bg-card p-3 sm:p-4 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-foreground">{t("newOrder")}</h4>
                    <span className="flex items-center gap-1 rounded bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary">
                      <Zap className="h-3 w-3" /> {t("autoPrintOnTap")}
                    </span>
                  </div>
                  <FoodGrid waiterId={selectedId} source="waiter" />
                </div>

                {/* Side Stats */}
                <div className="flex w-full lg:w-56 shrink-0 flex-col gap-3 overflow-y-auto">
                  {/* Sales card */}
                  <div className="rounded-xl border border-border bg-card p-4">
                    <div className="mb-2 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      <TrendingUp className="h-3.5 w-3.5 text-primary" /> {t("totalSales")}
                    </div>
                    <div className="text-2xl font-bold text-foreground tabular-nums">
                      {totalSales.toLocaleString()}
                      <span className="ml-1 text-xs font-medium text-muted-foreground">{t("etb")}</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="rounded-lg bg-accent p-2.5 text-center">
                        <div className="text-lg font-bold text-foreground tabular-nums">{waiterOrders.length}</div>
                        <div className="text-[9px] text-muted-foreground">{t("totalOrders")}</div>
                      </div>
                      <div className="rounded-lg bg-primary/10 p-2.5 text-center">
                        <div className="text-lg font-bold text-primary tabular-nums">{todayOrders.length}</div>
                        <div className="text-[9px] text-primary/60">{t("ordersToday")}</div>
                      </div>
                    </div>
                  </div>

                  {/* Recent tickets */}
                  <div className="flex-1 overflow-hidden rounded-xl border border-border bg-card p-4">
                    <div className="mb-2 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      <History className="h-3.5 w-3.5" /> {t("historyTab")}
                    </div>
                    <div className="space-y-1.5 overflow-y-auto max-h-60">
                      {waiterOrders.slice(0, 10).map((o) => (
                        <div key={o.createdAt} className="flex flex-col gap-1 rounded-lg bg-accent p-2.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-primary tabular-nums">#{o.id}</span>
                            <Badge variant={o.source === "assigned" ? "default" : "secondary"}
                              className="text-[8px] font-medium px-1.5 py-0 rounded">
                              {o.source === "assigned" ? t("assigned") : t("directWaiter")}
                            </Badge>
                          </div>
                          <div className="font-medium text-foreground truncate">{o.itemName}</div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-muted-foreground">{fmt12hFull(o.createdAt)}</span>
                            <ReprintButton order={o} />
                          </div>
                        </div>
                      ))}
                      {waiterOrders.length === 0 && (
                        <div className="py-6 text-center text-[11px] text-muted-foreground">{t("noOrdersFound")}</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function WaiterCard({
  id, name, active, count, sales, isSelected, compact, onSelect,
}: {
  id: string; name: string; active: boolean; count: number; sales: number;
  isSelected: boolean; compact: boolean; onSelect: () => void;
}) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [val, setVal]         = useState(name);
  const initials = name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  if (compact) {
    return (
      <div
        onClick={onSelect}
        className={cn(
          "flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 transition-all duration-150",
          isSelected
            ? "border-primary/40 bg-primary/5"
            : "border-border bg-card hover:border-primary/20 hover:bg-accent",
        )}
      >
        <div className="relative shrink-0">
          <Avatar className={cn("h-8 w-8 border", isSelected ? "border-primary/30" : "border-border")}>
            <AvatarFallback className="bg-primary/10 text-[10px] font-bold text-primary">{initials}</AvatarFallback>
          </Avatar>
          <span className={cn("absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card", active ? "bg-emerald-400" : "bg-zinc-500")} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-foreground truncate">{name}</div>
          <div className="text-[10px] text-muted-foreground tabular-nums">{count} {t("order")} · {sales.toLocaleString()} {t("etb")}</div>
        </div>
        {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-primary" />}
      </div>
    );
  }

  return (
    <div
      onClick={onSelect}
      className={cn(
        "press group relative cursor-pointer overflow-hidden rounded-xl border bg-card transition-all duration-150",
        isSelected
          ? "border-primary/40 bg-primary/5"
          : "border-border hover:border-primary/20",
      )}
    >
      <div className="flex flex-col items-center gap-2.5 p-5">
        <div className="relative">
          <Avatar className={cn("h-14 w-14 border-2", isSelected ? "border-primary/20" : "border-border")}>
            <AvatarFallback className="bg-primary/10 text-lg font-bold text-primary">{initials}</AvatarFallback>
          </Avatar>
          <span className={cn(
            "absolute bottom-0 right-0 h-4 w-4 rounded-full border-[2px] border-card",
            active ? "bg-emerald-400" : "bg-zinc-500",
          )} />
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold text-foreground">{name}</div>
          <div className="mt-1 text-[11px] text-muted-foreground tabular-nums">{count} {t("order")}</div>
          <div className="mt-1 text-sm font-bold text-primary tabular-nums">{sales.toLocaleString()} {t("etb")}</div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex justify-center gap-1 border-t border-border bg-accent/50 p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
        <Dialog open={editing} onOpenChange={setEditing}>
          <DialogTrigger asChild>
            <Button size="sm" variant="ghost" className="h-7 w-7 rounded-md text-muted-foreground hover:text-foreground"
              onClick={(e) => e.stopPropagation()}>
              <Pencil className="h-3 w-3" />
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-xl" onClick={(e) => e.stopPropagation()}>
            <DialogHeader><DialogTitle>{t("edit")}</DialogTitle></DialogHeader>
            <Input value={val} onChange={(e) => setVal(e.target.value)} className="h-10 rounded-lg" />
            <DialogFooter>
              <Button className="rounded-lg bg-primary text-white hover:bg-primary/90"
                onClick={() => { actions.renameWaiter(id, val.trim() || name); setEditing(false); }}>
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button size="sm" variant="ghost" className="h-7 rounded-md text-[10px] font-medium text-muted-foreground"
          onClick={(e) => { e.stopPropagation(); actions.toggleWaiter(id); }}>
          {active ? "OFF" : "ON"}
        </Button>

        <Button size="sm" variant="ghost" className="h-7 w-7 rounded-md text-muted-foreground hover:text-destructive"
          onClick={(e) => { e.stopPropagation(); if (confirm(`${t("remove")} ${name}?`)) actions.removeWaiter(id); }}>
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}
