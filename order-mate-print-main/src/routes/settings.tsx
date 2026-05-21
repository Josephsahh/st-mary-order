import { createFileRoute } from "@tanstack/react-router";
import { useStore, actions } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings as SettingsIcon, Tag } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/settings")({
  component: Settings,
  head: () => ({ meta: [{ title: "Settings — St. Mary Order" }] }),
});

function Settings() {
  const items = useStore((s) => s.items);
  const { t } = useTranslation();

  return (
    <div className="max-w-2xl space-y-4 animate-pop">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <SettingsIcon className="h-4 w-4 text-muted-foreground" />
        <div>
          <h2 className="text-sm font-semibold text-foreground">{t("settings")}</h2>
          <p className="text-[11px] text-muted-foreground">{t("configureMenu")}</p>
        </div>
      </div>

      {/* Prices card */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <Tag className="h-3.5 w-3.5 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">{t("foodItemPrices")}</h3>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {items.map((it) => (
            <div
              key={it.id}
              className="flex items-center gap-3 rounded-lg border border-border bg-accent/30 px-3 py-2.5 transition-colors hover:bg-accent hover:border-primary/20"
            >
              <Label className="flex-1 text-xs font-medium text-foreground cursor-default">
                {it.name}
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  className="h-8 w-24 rounded-md border-border bg-card text-right text-xs font-semibold"
                  defaultValue={it.price}
                  onBlur={(e) => {
                    const v = Number(e.target.value);
                    if (!isNaN(v) && v >= 0) actions.updateItemPrice(it.id, v);
                  }}
                />
                <span className="w-6 text-[10px] font-medium text-muted-foreground">{t("etb")}</span>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-3 text-[11px] text-muted-foreground">
          {t("priceEditTip")}
        </p>
      </div>
    </div>
  );
}
