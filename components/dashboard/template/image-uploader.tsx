"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  deleteEventImageByUrl,
  isManagedImageUrl,
  uploadEventImage,
} from "@/lib/storage/event-assets";
import { cn } from "@/lib/utils";

type ImageUploaderProps = {
  eventId: string;
  kind: "hero" | "gallery";
  value: string;
  onChange: (url: string) => void;
  onRemove?: () => void;
  label?: string;
  aspectClassName?: string;
};

export function ImageUploader({
  eventId,
  kind,
  value,
  onChange,
  onRemove,
  label = "Imagen",
  aspectClassName = "aspect-[16/9]",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleFile(file: File) {
    startTransition(async () => {
      try {
        const result = await uploadEventImage(file, eventId, kind);
        onChange(result.url);
        setError(null);
      } catch (uploadError) {
        setError(
          uploadError instanceof Error ? uploadError.message : "No se pudo subir la imagen.",
        );
      }
    });
  }

  async function handleRemove() {
    if (onRemove) {
      onRemove();
      return;
    }

    onChange("");
    if (isManagedImageUrl(value)) {
      try {
        await deleteEventImageByUrl(value);
      } catch {
        // La imagen queda huérfana si falla el borrado; no bloquea el guardado.
      }
    }
  }

  return (
    <div className="space-y-2">
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl border border-admin-border bg-slate-50",
          aspectClassName,
        )}
      >
        {value ? (
          <Image src={value} alt={label} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sage-dark">
            <ImagePlus className="h-6 w-6" />
            <span className="text-xs">Sin imagen</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) handleFile(file);
            event.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={pending}
        >
          {pending ? "Subiendo..." : value ? "Cambiar imagen" : "Subir imagen"}
        </Button>
        {value ? (
          <Button type="button" variant="ghost" size="sm" onClick={handleRemove}>
            <Trash2 className="h-3.5 w-3.5" />
            Quitar
          </Button>
        ) : null}
      </div>

      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      <p className="text-[0.65rem] text-admin-muted-foreground">JPG, PNG o WebP · máximo 5 MB.</p>
    </div>
  );
}
