"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  contrastRatio,
  defaultPalette,
  paletteRoles,
  palettesEqual,
  type Palette,
  type PalettePresetOption,
} from "@/lib/templates/wedding-classic/palette";
import { cn } from "@/lib/utils";
import type { ActionState } from "@/lib/validation/common";

type PaletteEditorProps = {
  palette: Palette;
  onChange: (palette: Palette) => void;
  presets: PalettePresetOption[];
  canManagePresets?: boolean;
  onCreatePreset?: (name: string, palette: Palette) => Promise<ActionState>;
  onDeletePreset?: (id: string) => Promise<ActionState>;
};

function PaletteColorField({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`Color ${label}`}
          className="h-10 w-12 cursor-pointer rounded-lg border border-input bg-transparent p-1"
        />
        <Input
          key={value}
          defaultValue={value}
          onBlur={(event) => {
            const next = event.target.value.trim();
            if (/^#[0-9a-fA-F]{6}$/.test(next)) {
              onChange(next);
            } else {
              event.target.value = value;
            }
          }}
          className="h-10 font-mono text-xs"
          aria-label={`Hex ${label}`}
        />
      </div>
      <p className="text-[0.65rem] text-admin-muted-foreground">{description}</p>
    </div>
  );
}

function ContrastSummary({ palette }: { palette: Palette }) {
  const checks = [
    { label: "Acento", value: contrastRatio(palette.accent, palette.background) },
    { label: "Texto", value: contrastRatio(palette.ink, palette.background) },
    { label: "Texto secundario", value: contrastRatio(palette.muted, palette.background) },
  ];
  const low = checks.filter((check) => check.value < 4.5);

  return (
    <div className="rounded-xl border border-admin-border bg-white/60 p-3 text-xs">
      <p className="text-admin-muted-foreground">Contraste sobre el fondo:</p>
      <div className="mt-2 flex flex-wrap gap-3">
        {checks.map((check) => (
          <span
            key={check.label}
            className={check.value >= 4.5 ? "text-sage-dark" : "text-destructive"}
          >
            {check.label}: {check.value.toFixed(2)}:1
          </span>
        ))}
      </div>
      {low.length > 0 ? (
        <p className="mt-2 text-destructive">
          Contraste bajo en {low.map((check) => check.label).join(", ")}. Ajusta esos colores
          para mejor legibilidad.
        </p>
      ) : (
        <p className="mt-2 text-sage-dark">Contraste AA correcto en textos.</p>
      )}
    </div>
  );
}

export function PaletteEditor({
  palette,
  onChange,
  presets,
  canManagePresets = false,
  onCreatePreset,
  onDeletePreset,
}: PaletteEditorProps) {
  const [presetName, setPresetName] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function handleCreate() {
    if (!onCreatePreset) return;

    const name = presetName.trim();
    if (!name) {
      setMessage({ ok: false, text: "Escribe un nombre para el preset." });
      return;
    }

    startTransition(async () => {
      const result = await onCreatePreset(name, palette);
      setMessage({
        ok: result.ok,
        text: result.message ?? "Preset guardado.",
      });
      if (result.ok) {
        setPresetName("");
      }
    });
  }

  function handleDelete(id: string, name: string) {
    if (!onDeletePreset) return;
    if (!window.confirm(`¿Eliminar el preset "${name}"?`)) return;

    startTransition(async () => {
      const result = await onDeletePreset(id);
      setMessage({
        ok: result.ok,
        text: result.message ?? "Preset eliminado.",
      });
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {presets.map((preset) => {
          const selected = palettesEqual(palette, preset.palette);

          return (
            <span
              key={preset.id}
              className={cn(
                "inline-flex items-stretch overflow-hidden rounded-md border",
                selected
                  ? "border-sage-dark ring-1 ring-sage-dark/30"
                  : "border-admin-border",
              )}
            >
              <button
                type="button"
                onClick={() => onChange({ ...preset.palette })}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium transition",
                  selected
                    ? "bg-sage-dark text-white"
                    : "bg-white text-admin-ink hover:bg-slate-50",
                )}
              >
                {preset.name}
              </button>
              {!preset.builtin && canManagePresets && onDeletePreset ? (
                <button
                  type="button"
                  onClick={() => handleDelete(preset.id, preset.name)}
                  aria-label={`Eliminar preset ${preset.name}`}
                  className="border-l border-admin-border/70 px-2 text-admin-muted transition hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </span>
          );
        })}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => onChange({ ...defaultPalette })}
        >
          Restablecer
        </Button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {paletteRoles.map((role) => (
          <PaletteColorField
            key={role.key}
            label={role.label}
            description={role.description}
            value={palette[role.key]}
            onChange={(value) => onChange({ ...palette, [role.key]: value })}
          />
        ))}
      </div>

      <ContrastSummary palette={palette} />

      {canManagePresets && onCreatePreset ? (
        <div className="rounded-xl border border-admin-border bg-white/60 p-3">
          <Label htmlFor="preset-name" className="text-xs">
            Guardar paleta actual como preset compartido
          </Label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Input
              id="preset-name"
              value={presetName}
              onChange={(event) => setPresetName(event.target.value)}
              maxLength={60}
              placeholder="Ej. Beige elegante"
              className="h-10"
            />
            <Button type="button" onClick={handleCreate} disabled={pending}>
              Guardar preset
            </Button>
          </div>
          <p className="mt-1 text-[0.65rem] text-admin-muted-foreground">
            Los presets compartidos estarán disponibles para todos los clientes.
          </p>
          {message ? (
            <p
              className={cn(
                "mt-2 text-xs",
                message.ok ? "text-sage-dark" : "text-destructive",
              )}
            >
              {message.text}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
