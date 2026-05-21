import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Toaster } from "@/components/ui/sonner";
import { Beef, Clock, Menu } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { initStore, useStore } from "@/lib/store";
import { useTranslation } from "@/lib/i18n";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-sm text-center">
        <h1 className="text-6xl font-bold text-muted-foreground/30">404</h1>
        <p className="mt-3 text-sm text-muted-foreground">Page not found</p>
        <Link to="/" className="mt-5 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-sm text-center">
        <h1 className="text-lg font-semibold text-foreground">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">An unexpected error occurred.</p>
        <div className="mt-5 flex justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
            Retry
          </button>
          <a href="/" className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-accent">
            Home
          </a>
        </div>
      </div>
    </div>
  );
}

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground tabular-nums">
      <Clock className="h-3.5 w-3.5" />
      {time.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true })}
    </div>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const path    = useRouterState({ select: (s) => s.location.pathname });
  const loading = useStore((s) => s.loading);
  const { t }   = useTranslation();

  useEffect(() => { initStore(); }, []);

  const titles: Record<string, string> = {
    "/":                t("dashboard"),
    "/waiters":         t("waiters"),
    "/customer-orders": t("customerOrders"),
    "/kitchen-tickets": t("kitchenTickets"),
    "/waiter-tickets":  t("waiterTickets"),
    "/history":         t("history"),
    "/printer-settings":t("printerSettings"),
    "/settings":        t("settings"),
  };
  const title = titles[path] ?? (path.startsWith("/waiters/") ? t("waiters") : "St. Mary Order");

  return (
    <QueryClientProvider client={queryClient}>
      <SidebarProvider>
        <div className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-background">
          <AppSidebar />
          <MobileAutoClose />
          <div className="flex flex-1 flex-col overflow-hidden min-w-0">

            {/* Header */}
            <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-[#141722]/95 px-3 sm:px-5 backdrop-blur-md safe-top">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <SidebarTrigger className="shrink-0 text-muted-foreground hover:text-foreground" />
                <div className="h-4 w-px bg-border shrink-0" />
                <h1 className="text-sm font-semibold text-foreground truncate">{title}</h1>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {loading && (
                  <div className="flex items-center gap-2 text-xs font-medium text-amber-500">
                    <div className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
                    Syncing
                  </div>
                )}
                <LiveClock />
              </div>
            </header>

            {/* Loading screen */}
            {loading ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-primary text-white">
                  <Beef className="h-7 w-7" />
                </div>
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="text-xs font-medium text-muted-foreground">Connecting to database…</p>
              </div>
            ) : (
              <main className="flex-1 overflow-auto p-3 sm:p-5 safe-bottom">
                <Outlet />
              </main>
            )}

          </div>
        </div>
        <Toaster richColors position="top-right" />
      </SidebarProvider>
    </QueryClientProvider>
  );
}

/** Auto-close mobile sidebar drawer when the route changes */
function MobileAutoClose() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { isMobile, setOpenMobile } = useSidebar();
  const prev = useRef(path);

  useEffect(() => {
    if (isMobile && path !== prev.current) {
      setOpenMobile(false);
    }
    prev.current = path;
  }, [path, isMobile, setOpenMobile]);

  return null;
}
