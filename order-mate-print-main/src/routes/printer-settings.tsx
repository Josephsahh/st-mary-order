import { createFileRoute } from "@tanstack/react-router";
import {
  connectPrinter, disconnectPrinter, testPrint,
  isBluetoothSupported, getPrinterStatus, onPrinterChange,
} from "@/lib/printer";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bluetooth, BluetoothOff, Printer, Zap, WifiOff } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/printer-settings")({
  component: PrinterSettings,
  head: () => ({ meta: [{ title: "Printer Settings — St. Mary Order" }] }),
});

function PrinterSettings() {
  const [status, setStatus] = useState(getPrinterStatus());
  const [connecting, setConnecting] = useState(false);
  const [testing, setTesting] = useState(false);
  const supported = isBluetoothSupported();
  const { t } = useTranslation();

  useEffect(() => {
    const off = onPrinterChange((c, n) => setStatus({ connected: c, name: n }));
    return () => off();
  }, []);

  const doConnect = async () => {
    setConnecting(true);
    try {
      const name = await connectPrinter();
      toast.success(`Connected to ${name}`);
    } catch (e: any) {
      toast.error(e?.message ?? "Connection failed");
    } finally {
      setConnecting(false);
    }
  };

  const doTest = async () => {
    setTesting(true);
    try {
      await testPrint();
      toast.success("Test print sent!");
    } catch (e: any) {
      toast.error(e?.message ?? "Test failed");
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="max-w-xl space-y-4 animate-pop">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <Printer className="h-4 w-4 text-muted-foreground" />
        <div>
          <h2 className="text-sm font-semibold text-foreground">{t("printerSettings")}</h2>
          <p className="text-[11px] text-muted-foreground">{t("bluetoothSetup")}</p>
        </div>
      </div>

      {/* Status card */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className={`flex items-center gap-3 p-5 ${status.connected ? "bg-emerald-500/5" : "bg-accent/30"}`}>
          <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${
            status.connected ? "bg-emerald-500/10" : "bg-accent"
          }`}>
            {status.connected
              ? <Bluetooth className="h-5 w-5 text-emerald-400" />
              : <BluetoothOff className="h-5 w-5 text-zinc-500" />
            }
          </div>
          <div className="flex-1">
            <div className={`text-sm font-semibold ${status.connected ? "text-emerald-400" : "text-zinc-400"}`}>
              {status.connected ? t("connected") : t("disconnected")}
            </div>
            <div className="text-xs text-muted-foreground">
              {status.connected ? status.name : t("noPrinterPaired")}
            </div>
          </div>
          <span className={`flex h-2.5 w-2.5 rounded-full ${status.connected ? "bg-emerald-400 animate-glow" : "bg-zinc-600"}`} />
        </div>

        <div className="p-4 space-y-2.5">
          {!supported && (
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-400">
              <div className="flex items-center gap-2 font-semibold">
                <WifiOff className="h-3.5 w-3.5" />
                {t("webBluetoothNotSupported")}
              </div>
              <p className="mt-1 text-[11px] text-amber-400/70">{t("webBluetoothTip")}</p>
            </div>
          )}

          <div className="grid gap-2">
            <button
              onClick={doConnect}
              disabled={!supported || connecting}
              className="press flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-xs font-medium text-white transition hover:bg-primary/90 disabled:opacity-40"
            >
              <Bluetooth className="h-3.5 w-3.5" />
              {connecting ? t("connecting") : status.connected ? t("reconnectPrinter") : t("connectPrinter")}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={doTest}
                disabled={!status.connected || testing}
                className="press flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-card text-xs font-medium text-foreground transition hover:bg-accent disabled:opacity-40"
              >
                <Zap className="h-3.5 w-3.5 text-primary" />
                {testing ? t("printing") : t("testPrint")}
              </button>

              <button
                onClick={() => { disconnectPrinter(); toast.success("Disconnected"); }}
                disabled={!status.connected}
                className="press flex h-9 items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 text-xs font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-40"
              >
                <WifiOff className="h-3.5 w-3.5" />
                {t("disconnect")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="mb-3 text-sm font-semibold text-foreground">{t("setupTips")}</h3>
        <div className="space-y-2">
          {[
            t("tip1"),
            t("tip2"),
            t("tip3"),
            t("tip4"),
          ].map((tip, i) => (
            <div key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-primary/10 text-[9px] font-bold text-primary">{i + 1}</span>
              {tip}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
