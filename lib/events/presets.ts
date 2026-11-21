import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import {
  palettePresets,
  paletteSchema,
  type PalettePresetOption,
} from "@/lib/templates/wedding-classic/palette";

export function getBuiltinPalettePresets(): PalettePresetOption[] {
  return palettePresets.map((preset) => ({
    id: `builtin:${preset.key}`,
    name: preset.name,
    palette: preset.palette,
    builtin: true,
  }));
}

export async function getSharedPalettePresets(
  supabase: SupabaseClient<Database>,
): Promise<PalettePresetOption[]> {
  const { data } = await supabase
    .from("palette_presets")
    .select("id, name, palette")
    .order("name", { ascending: true });

  const custom = (data ?? []).flatMap<PalettePresetOption>((row) => {
    const parsed = paletteSchema.safeParse(row.palette);
    if (!parsed.success) return [];
    return [{ id: row.id, name: row.name, palette: parsed.data, builtin: false }];
  });

  return [...getBuiltinPalettePresets(), ...custom];
}
