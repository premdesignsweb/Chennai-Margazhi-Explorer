import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Dataset } from "@/types";

/** Read every row of a table (Supabase returns at most 1000 rows per request). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function all<T>(sb: SupabaseClient<any, "public", any>, table: string): Promise<T[]> {
  const rows: T[] = []; const size = 1000;
  for (let from = 0; ; from += size) {
    const { data, error } = await sb.from(table).select("*").range(from, from + size - 1);
    if (error) throw new Error(`Supabase ${table}: ${error.message}`);
    rows.push(...((data ?? []) as T[]));
    if (!data || data.length < size) break;
  }
  return rows;
}

export async function loadSupabaseDataset(): Promise<Dataset> {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  const [seasons, venues, halls, organizers, artistes, specializations, concerts, concert_artistes, concert_categories, caterers, catering_assignments, daily_menus, menu_items] =
    await Promise.all(
      ["seasons", "venues", "halls", "organizers", "artistes", "specializations", "concerts", "concert_artistes", "concert_categories", "caterers", "catering_assignments", "daily_menus", "menu_items"].map((t) => all(sb, t)),
    );
  return { seasons, venues, halls, organizers, artistes, specializations, concerts, concert_artistes, concert_categories, caterers, catering_assignments, daily_menus, menu_items } as Dataset;
}
