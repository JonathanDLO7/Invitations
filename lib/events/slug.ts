import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function ensureUniqueSlug(
  supabase: SupabaseClient<Database>,
  value: string,
  excludeId?: string,
) {
  const base = slugify(value) || "evento";
  let candidate = base;
  let suffix = 1;

  while (true) {
    let query = supabase.from("events").select("id").eq("slug", candidate);
    if (excludeId) {
      query = query.neq("id", excludeId);
    }
    const { data } = await query.maybeSingle();

    if (!data) {
      return candidate;
    }

    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
}
