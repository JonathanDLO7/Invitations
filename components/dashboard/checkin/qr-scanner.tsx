"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  BrowserCodeReader,
  BrowserQRCodeReader,
  type IScannerControls,
} from "@zxing/browser";
import { Camera, CameraOff, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

export function QrScanner({ eventId }: { eventId: string }) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const handledRef = useRef(false);
  const [active, setActive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState("");

  useEffect(() => {
    return () => {
      controlsRef.current?.stop();
    };
  }, []);

  function handleResult(text: string) {
    if (handledRef.current) return;
    handledRef.current = true;
    controlsRef.current?.stop();
    controlsRef.current = null;
    setActive(false);
    router.push(`/admin/events/${eventId}/checkin?qr=${encodeURIComponent(text)}`);
  }

  function stop() {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setActive(false);
  }

  async function start() {
    if (active || starting || !videoRef.current) return;
    setError(null);
    setStarting(true);
    handledRef.current = false;

    try {
      let selected = deviceId;

      if (!devices.length) {
        const available = await BrowserCodeReader.listVideoInputDevices();
        setDevices(available);
        selected = available[0]?.deviceId ?? "";
        if (selected) setDeviceId(selected);
      }

      const reader = new BrowserQRCodeReader();
      const controls = await reader.decodeFromConstraints(
        {
          video: {
            ...(selected
              ? { deviceId: { exact: selected } }
              : { facingMode: { ideal: "environment" } }),
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        },
        videoRef.current,
        (result) => {
          if (!result) return;
          handleResult(result.getText());
        },
      );

      controlsRef.current = controls;
      setActive(true);
    } catch {
      setError(
        "No se pudo iniciar la cámara. Revisa los permisos del navegador o usa la búsqueda manual.",
      );
    } finally {
      setStarting(false);
    }
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setStarting(true);
    const url = URL.createObjectURL(file);

    try {
      const result = await new BrowserQRCodeReader().decodeFromImageUrl(url);
      handleResult(result.getText());
    } catch {
      setError("No se detectó un QR en la imagen. Intenta con otra foto o la búsqueda manual.");
    } finally {
      URL.revokeObjectURL(url);
      setStarting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-admin-border bg-admin-primary/90">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          muted
          playsInline
        />
        {!active ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/70">
            <Camera className="h-8 w-8" />
            <p className="text-xs uppercase tracking-[0.2em]">Cámara apagada</p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          onClick={active ? stop : start}
          disabled={starting}
          className="h-10 px-4"
        >
          {active ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
          {starting ? "Abriendo..." : active ? "Detener cámara" : "Activar cámara"}
        </Button>

        <Button asChild type="button" variant="outline" className="h-10 px-4">
          <label htmlFor="qr-file">
            <Upload className="h-4 w-4" />
            Subir imagen
          </label>
        </Button>
        <input
          id="qr-file"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleFile}
          disabled={starting}
        />

        {devices.length > 1 ? (
          <select
            value={deviceId}
            onChange={(event) => {
              if (active) stop();
              setDeviceId(event.target.value);
            }}
            className="h-10 rounded-md border border-admin-border bg-white px-2 text-sm text-admin-ink"
            aria-label="Seleccionar cámara"
          >
            {devices.map((device, index) => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label || `Cámara ${index + 1}`}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      <p className="text-xs leading-relaxed text-admin-muted">
        Apunta al QR del invitado. También puedes buscar por nombre, teléfono, correo o los
        últimos 4 caracteres del link.
      </p>
    </div>
  );
}
