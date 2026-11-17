"use client";

import { useRef, useState, useTransition } from "react";
import { Music2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  deleteEventAssetByUrl,
  isManagedAssetUrl,
  uploadEventAudio,
} from "@/lib/storage/event-assets";

type AudioUploaderProps = {
  eventId: string;
  value: string;
  onChange: (url: string) => void;
};

export function AudioUploader({ eventId, value, onChange }: AudioUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleFile(file: File) {
    startTransition(async () => {
      try {
        const result = await uploadEventAudio(file, eventId);
        onChange(result.url);
        setError(null);
      } catch (uploadError) {
        setError(
          uploadError instanceof Error ? uploadError.message : "No se pudo subir el audio.",
        );
      }
    });
  }

  async function handleRemove() {
    onChange("");
    if (isManagedAssetUrl(value)) {
      try {
        await deleteEventAssetByUrl(value);
      } catch {
        // El archivo queda huérfano si falla el borrado; no bloquea el guardado.
      }
    }
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-admin-border bg-slate-50 p-4">
        {value ? (
          <audio src={value} controls preload="metadata" className="w-full" />
        ) : (
          <div className="flex items-center gap-2 text-sm text-sage-dark">
            <Music2 className="h-4 w-4" />
            Sin música seleccionada
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,audio/wav,audio/x-wav"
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
          {pending ? "Subiendo..." : value ? "Cambiar audio" : "Subir audio"}
        </Button>
        {value ? (
          <Button type="button" variant="ghost" size="sm" onClick={handleRemove}>
            <Trash2 className="h-3.5 w-3.5" />
            Quitar
          </Button>
        ) : null}
      </div>

      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      <p className="text-[0.65rem] text-admin-muted-foreground">
        MP3, M4A, OGG o WAV · máximo 15 MB.
      </p>
    </div>
  );
}
