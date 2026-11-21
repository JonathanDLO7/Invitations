"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import type {
  Palette,
  PalettePresetOption,
} from "@/lib/templates/wedding-classic/palette";
import { initialActionState, type ActionState } from "@/lib/validation/common";
import { PaletteEditor } from "./palette-editor";

type ClientDesignEditorProps = {
  eventId: string;
  initialPalette: Palette;
  presets: PalettePresetOption[];
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
};

export function ClientDesignEditor({
  eventId,
  initialPalette,
  presets,
  action,
}: ClientDesignEditorProps) {
  const [palette, setPalette] = useState<Palette>(initialPalette);
  const [state, formAction, pending] = useActionState(action, initialActionState);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="palette" value={JSON.stringify(palette)} />

      <PaletteEditor palette={palette} onChange={setPalette} presets={presets} />

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : "Guardar colores"}
        </Button>
        {state.message ? (
          <p
            className={
              state.ok
                ? "text-xs font-medium text-sage-dark"
                : "text-xs text-destructive"
            }
          >
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
