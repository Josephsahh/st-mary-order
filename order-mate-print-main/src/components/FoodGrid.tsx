import { useStore, actions, getWaiterName, type Order } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { printReceipts, getPrinterStatus, fallbackPrint } from "@/lib/printer";
import { Printer, Beef, Flame, Drumstick, Soup, Salad, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";

const ICONS: Record<string, any> = {
  "raw-1":    Beef,
  "raw-h":    Beef,
  "cooked-1": Flame,
  "cooked-h": Flame,
  special:    Sparkles,
  kitfo:      Drumstick,
  dulet:      Soup,
  "senber-h": Salad,
  "senber-q": Salad,
  combo:      Sparkles,
};

const ITEM_COLORS: Record<string, { bg: string; icon: string }> = {
  "raw-1":    { bg: "bg-red-500/10",    icon: "text-red-400"    },
  "raw-h":    { bg: "bg-red-500/10",    icon: "text-red-400"    },
  "cooked-1": { bg: "bg-orange-500/10", icon: "text-orange-400" },
  "cooked-h": { bg: "bg-orange-500/10", icon: "text-orange-400" },
  special:    { bg: "bg-violet-500/10", icon: "text-violet-400" },
  kitfo:      { bg: "bg-amber-500/10",  icon: "text-amber-400"  },
  dulet:      { bg: "bg-teal-500/10",   icon: "text-teal-400"   },
  "senber-h": { bg: "bg-emerald-500/10",icon: "text-emerald-400"},
  "senber-q": { bg: "bg-emerald-500/10",icon: "text-emerald-400"},
  combo:      { bg: "bg-blue-500/10",   icon: "text-blue-400"   },
};

export function FoodGrid({
  waiterId,
  source,
}: {
  waiterId: string | null;
  source: "waiter" | "customer";
}) {
  const items  = useStore((s) => s.items);
  const waiters = useStore((s) => s.waiters);
  const { t } = useTranslation();

  const handle = (itemId: string) => {
    const order      = actions.createOrder(itemId, waiterId, source);
    const waiterName = getWaiterName(order.waiterId, waiters);
    const { connected } = getPrinterStatus();

    toast.success(`${t("order")} #${order.id} — ${order.itemName}`, {
      description: connected ? "Sending to printer…" : "Opening print preview…",
    });

    printReceipts(order, waiterName).catch((e) => {
      console.error(e);
      toast.error("Print failed", { description: e?.message ?? "Unknown error" });
    });
  };

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((item) => {
        const Icon   = ICONS[item.id] ?? Beef;
        const colors = ITEM_COLORS[item.id] ?? { bg: "bg-zinc-500/10", icon: "text-zinc-400" };
        const foodKey = `food_${item.id}` as any;
        const displayName = t(foodKey) !== foodKey ? t(foodKey) : item.name;

        return (
          <button
            key={item.id}
            onClick={() => handle(item.id)}
            className={cn(
              "press group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card text-left",
              "transition-all duration-150 hover:border-primary/40 active:scale-[.98]",
            )}
          >
            {/* Icon area */}
            <div className={cn("flex items-center justify-center p-4 sm:p-6", colors.bg)}>
              <Icon className={cn("h-8 w-8 sm:h-10 sm:w-10 transition-transform duration-200 group-hover:scale-105", colors.icon)} />
            </div>

            {/* Info */}
            <div className="flex flex-col gap-0.5 sm:gap-1 p-2.5 sm:p-3">
              <div className="text-[11px] sm:text-xs font-semibold leading-tight text-foreground line-clamp-1">{displayName}</div>
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-primary tabular-nums">
                  {item.price.toLocaleString()}
                  <span className="ml-0.5 text-[9px] sm:text-[10px] font-medium text-muted-foreground"> {t("etb")}</span>
                </span>
                {item.price === 0 && (
                  <Badge variant="outline" className="text-[9px] font-medium px-1.5 rounded">SET PRICE</Badge>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function ReprintButton({ order }: { order: Order }) {
  const waiters = useStore((s) => s.waiters);

  const handle = async () => {
    const name = getWaiterName(order.waiterId, waiters);
    try {
      const { connected } = getPrinterStatus();
      if (connected) await printReceipts(order, name);
      else fallbackPrint(order, name);
      toast.success(`Reprinted #${order.id}`);
    } catch (e: any) {
      toast.error(e?.message ?? "Print failed");
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handle}
      className="h-7 rounded-md border-border text-[11px] font-medium hover:bg-accent hover:text-primary hover:border-primary/30"
    >
      <Printer className="mr-1 h-3 w-3" /> Reprint
    </Button>
  );
}
