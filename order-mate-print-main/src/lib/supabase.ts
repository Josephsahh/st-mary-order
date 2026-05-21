import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL  = "https://duxukrbzfxnuklvilwvz.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR1eHVrcmJ6ZnhudWtsdmlsd3Z6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1MTk2MDgsImV4cCI6MjA5NDA5NTYwOH0.JYhzxelCh7itf1Mngu_NDLhD_WdsX7jUvIszoT267ao";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

export type DbWaiter = {
  id: string;
  name: string;
  active: boolean;
  created_at?: string;
};

export type DbFoodItem = {
  id: string;
  name: string;
  price: number;
};

export type DbOrder = {
  id: number;
  item_id: string;
  item_name: string;
  price: number;
  created_at: string;
  waiter_id: string | null;
  source: "waiter" | "customer" | "assigned";
  paid: boolean;
};
