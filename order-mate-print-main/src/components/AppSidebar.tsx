import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  ChefHat,
  Receipt,
  History,
  Bluetooth,
  Settings as SettingsIcon,
  Beef,
  Languages,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";
import { useStore, actions } from "@/lib/store";

export function AppSidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { t, language } = useTranslation();

  const items = [
    { title: t("dashboard"),       url: "/",                icon: LayoutDashboard },
    { title: t("waiters"),         url: "/waiters",         icon: Users },
    { title: t("customerOrders"),  url: "/customer-orders", icon: ShoppingCart },
    { title: t("kitchenTickets"),  url: "/kitchen-tickets", icon: ChefHat },
    { title: t("waiterTickets"),   url: "/waiter-tickets",  icon: Receipt },
    { title: t("history"),         url: "/history",         icon: History },
    { title: t("printerSettings"), url: "/printer-settings",icon: Bluetooth },
    { title: t("settings"),        url: "/settings",        icon: SettingsIcon },
  ] as const;

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-border bg-[var(--sidebar)]"
    >
      {/* Logo */}
      <SidebarHeader className="px-4 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary text-white">
            <Beef className="h-4.5 w-4.5" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-tight text-foreground">St. Mary Order</span>
              <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">POS System</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2.5">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {items.map((it) => {
                const active =
                  it.url === "/"
                    ? path === "/"
                    : path === it.url || path.startsWith(it.url + "/");
                return (
                  <SidebarMenuItem key={it.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      className={cn(
                        "group relative h-10 rounded-lg px-3 text-[13px] font-medium transition-all duration-150",
                        active
                          ? "bg-primary/10 text-primary data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground",
                      )}
                    >
                      <Link to={it.url} className="flex items-center gap-2.5">
                        <it.icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{it.title}</span>
                        {active && (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <button
          onClick={() => actions.setLanguage(language === "en" ? "am" : "en")}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg p-2.5 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground",
            collapsed && "justify-center"
          )}
        >
          <Languages className="h-4 w-4" />
          {!collapsed && (
            <div className="flex flex-1 items-center justify-between">
              <span>{language === "en" ? "አማርኛ" : "English"}</span>
              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">{language.toUpperCase()}</span>
            </div>
          )}
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
