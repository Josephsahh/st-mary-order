import { useSyncExternalStore } from "react";
import { supabase } from "./supabase";

// ── Types ─────────────────────────────────────────────────────────
export type Waiter     = { id: string; name: string; active: boolean };
export type FoodItem   = { id: string; name: string; price: number };
export type OrderSource = "waiter" | "customer" | "assigned";
export type Order = {
  id: number;
  itemId: string;
  itemName: string;
  price: number;
  createdAt: string;
  waiterId: string | null;
  source: OrderSource;
  paid?: boolean;
};

type State = {
  waiters: Waiter[];
  items: FoodItem[];
  orders: Order[];
  counter: number;
  loading: boolean;
  language: "en" | "am";
};

// ── Default food items ─────────────────────────────────────────────
const defaultItems: FoodItem[] = [
  { id: "raw-1",    name: "1 Raw Meat",     price: 3800 },
  { id: "raw-h",    name: "1/2 Raw Meat",   price: 1900 },
  { id: "cooked-1", name: "1 Cooked Meat",  price: 3800 },
  { id: "cooked-h", name: "1/2 Cooked Meat",price: 1900 },
  { id: "special",  name: "Special",        price: 2000 },
  { id: "kitfo",    name: "Kitfo",          price: 2200 },
  { id: "dulet",    name: "Dulet",          price: 500  },
  { id: "senber-h", name: "1/2 Senber",     price: 900  },
  { id: "senber-q", name: "1/4 Senber",     price: 500  },
  { id: "combo",    name: "Combo",          price: 0    },
];

const defaultState: State = {
  waiters: [],
  items: defaultItems,
  orders: [],
  counter: 0,
  loading: true,
  language: (localStorage.getItem("meat-pos-lang") as "en" | "am") || "en",
};

// ── In-memory state ────────────────────────────────────────────────
let state: State = { ...defaultState };
const listeners  = new Set<() => void>();

function set(updater: (s: State) => State) {
  state = updater(state);
  listeners.forEach((l) => l());
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => selector(state),
    () => selector(defaultState),
  );
}

// ── Supabase bootstrap ─────────────────────────────────────────────
let isSubscribed = false;
export async function initStore() {
  set((s) => ({ ...s, loading: true }));

  const [waitersRes, ordersRes, itemsRes] = await Promise.all([
    supabase.from("waiters").select("*").order("created_at"),
    supabase.from("orders").select("*").order("created_at", { ascending: false }),
    supabase.from("food_items").select("*"),
  ]);

  const waiters: Waiter[] = (waitersRes.data ?? []).map((r: any) => ({
    id: r.id, name: r.name, active: r.active,
  }));

  const orders: Order[] = (ordersRes.data ?? []).map((r: any) => ({
    id:        r.id,
    itemId:    r.item_id,
    itemName:  r.item_name,
    price:     r.price,
    createdAt: r.created_at,
    waiterId:  r.waiter_id,
    source:    r.source,
    paid:      r.paid,
  }));

  // Use DB items if they exist, otherwise keep defaults
  const items: FoodItem[] = itemsRes.data && itemsRes.data.length > 0
    ? (itemsRes.data as any[]).map((r) => ({ id: r.id, name: r.name, price: r.price }))
    : defaultItems;

  // Derive counter from max order id
  const counter = orders.reduce((m, o) => Math.max(m, o.id), 0);

  set((s) => ({ ...s, waiters, orders, items, counter, loading: false }));

  // Seed food_items table if empty
  if (!itemsRes.data || itemsRes.data.length === 0) {
    await supabase.from("food_items").upsert(
      defaultItems.map((i) => ({ id: i.id, name: i.name, price: i.price })),
    );
  }

  // ── Real-time listeners ───────────────────────────────────────────
  if (!isSubscribed) {
    isSubscribed = true;
    supabase
      .channel("db-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "waiters" }, () => refreshWaiters())
      .on("postgres_changes", { event: "*", schema: "public", table: "orders"  }, () => refreshOrders())
      .on("postgres_changes", { event: "*", schema: "public", table: "food_items" }, () => refreshItems())
      .subscribe();
  }
}

async function refreshWaiters() {
  const { data } = await supabase.from("waiters").select("*").order("created_at");
  if (data) {
    set((s) => ({
      ...s,
      waiters: data.map((r: any) => ({ id: r.id, name: r.name, active: r.active })),
    }));
  }
}

async function refreshOrders() {
  const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
  if (data) {
    const orders: Order[] = data.map((r: any) => ({
      id: r.id, itemId: r.item_id, itemName: r.item_name,
      price: r.price, createdAt: r.created_at,
      waiterId: r.waiter_id, source: r.source, paid: r.paid,
    }));
    const counter = orders.reduce((m, o) => Math.max(m, o.id), 0);
    set((s) => ({ ...s, orders, counter }));
  }
}

async function refreshItems() {
  const { data } = await supabase.from("food_items").select("*");
  if (data) {
    set((s) => ({ ...s, items: data.map((r: any) => ({ id: r.id, name: r.name, price: r.price })) }));
  }
}

// ── Actions ────────────────────────────────────────────────────────
export const actions = {
  async addWaiter(name: string) {
    const id = `w-${Date.now()}`;
    // Optimistic update
    set((s) => ({ ...s, waiters: [...s.waiters, { id, name, active: true }] }));
    await supabase.from("waiters").insert({ id, name, active: true });
  },

  async toggleWaiter(id: string) {
    const w = state.waiters.find((x) => x.id === id);
    if (!w) return;
    const active = !w.active;
    set((s) => ({ ...s, waiters: s.waiters.map((x) => x.id === id ? { ...x, active } : x) }));
    await supabase.from("waiters").update({ active }).eq("id", id);
  },

  async renameWaiter(id: string, name: string) {
    set((s) => ({ ...s, waiters: s.waiters.map((x) => x.id === id ? { ...x, name } : x) }));
    await supabase.from("waiters").update({ name }).eq("id", id);
  },

  async removeWaiter(id: string) {
    set((s) => ({ ...s, waiters: s.waiters.filter((x) => x.id !== id) }));
    await supabase.from("waiters").delete().eq("id", id);
  },

  async updateItemPrice(id: string, price: number) {
    set((s) => ({ ...s, items: s.items.map((i) => i.id === id ? { ...i, price } : i) }));
    await supabase.from("food_items").update({ price }).eq("id", id);
  },

  createOrder(itemId: string, waiterId: string | null, source: OrderSource): Order {
    const item  = state.items.find((i) => i.id === itemId)!;
    const next  = (state.counter % 100) + 1;
    const now   = new Date().toISOString();
    const order: Order = {
      id: next, itemId, itemName: item.name, price: item.price,
      createdAt: now, waiterId, source,
      paid: source === "waiter" ? true : false,
    };

    // Optimistic update
    set((s) => ({ ...s, orders: [order, ...s.orders], counter: next }));

    // Persist to Supabase
    supabase.from("orders").insert({
      id:        next,
      item_id:   itemId,
      item_name: item.name,
      price:     item.price,
      created_at: now,
      waiter_id: waiterId,
      source,
      paid: source === "waiter",
    }).then(({ error }) => {
      if (error) console.error("Order insert error:", error);
    });

    return order;
  },

  async assignWaiter(orderKey: number, createdAt: string, waiterId: string) {
    set((s) => ({
      ...s,
      orders: s.orders.map((o) =>
        o.id === orderKey && o.createdAt === createdAt
          ? { ...o, waiterId, source: "assigned", paid: true }
          : o,
      ),
    }));
    await supabase
      .from("orders")
      .update({ waiter_id: waiterId, source: "assigned", paid: true })
      .eq("id", orderKey)
      .eq("created_at", createdAt);
  },

  setLanguage(lang: "en" | "am") {
    localStorage.setItem("meat-pos-lang", lang);
    set((s) => ({ ...s, language: lang }));
  },

  async markPaid(orderId: number, createdAt: string, paid: boolean) {
    set((s) => ({
      ...s,
      orders: s.orders.map((o) =>
        o.id === orderId && o.createdAt === createdAt ? { ...o, paid } : o,
      ),
    }));
    await supabase
      .from("orders")
      .update({ paid })
      .eq("id", orderId)
      .eq("created_at", createdAt);
  },

  async markAllPaidForWaiter(waiterId: string, paid: boolean) {
    set((s) => ({
      ...s,
      orders: s.orders.map((o) =>
        o.waiterId === waiterId ? { ...o, paid } : o,
      ),
    }));
    await supabase
      .from("orders")
      .update({ paid })
      .eq("waiter_id", waiterId);
  },
};

// ── Helpers ────────────────────────────────────────────────────────
export function getWaiterName(id: string | null, waiters: Waiter[]) {
  if (!id) return "Unassigned";
  return waiters.find((w) => w.id === id)?.name ?? "Unknown";
}

export function fmt12h(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit", hour12: false,
  });
}

export function fmt12hFull(iso: string) {
  const d = new Date(iso);
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit", hour12: false,
  })}`;
}

export function orderKey(o: Order) {
  return `${o.id}-${o.createdAt}`;
}
