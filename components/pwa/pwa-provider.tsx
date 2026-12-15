"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, RefreshCw, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const INSTALL_DISMISS_KEY = "inv:pwa-install-dismissed";
const DISMISS_MS = 14 * 24 * 60 * 60 * 1000;

function isStandaloneMode() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

function isIosDevice() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function wasInstallDismissed() {
  try {
    const raw = window.localStorage.getItem(INSTALL_DISMISS_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < DISMISS_MS;
  } catch {
    return false;
  }
}

export function PwaProvider() {
  const pathname = usePathname();
  const isInvitation = pathname?.startsWith("/i/") ?? false;
  const reloadRequested = useRef(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [iosDevice, setIosDevice] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    const standalone = isStandaloneMode();
    const ios = isIosDevice();
    const initialTimer = window.setTimeout(() => {
      setIosDevice(ios);
      if (!standalone && ios && !wasInstallDismissed()) {
        setShowInstall(true);
      }
    }, 0);

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
      if (!wasInstallDismissed()) setShowInstall(true);
    };

    const handleInstalled = () => {
      setShowInstall(false);
      setInstallEvent(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.clearTimeout(initialTimer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    let registration: ServiceWorkerRegistration | null = null;
    let cancelled = false;

    const handleControllerChange = () => {
      if (!reloadRequested.current) return;
      reloadRequested.current = false;
      window.location.reload();
    };

    const register = async () => {
      try {
        registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        if (cancelled || !registration) return;

        if (registration.waiting && navigator.serviceWorker.controller) {
          setWaitingWorker(registration.waiting);
        }

        registration.addEventListener("updatefound", () => {
          const installing = registration?.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              setWaitingWorker(installing);
            }
          });
        });
      } catch {
        // El service worker es una mejora progresiva; la app sigue funcionando sin él.
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void registration?.update();
      }
    };

    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
    document.addEventListener("visibilitychange", handleVisibility);
    void register();

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  function dismissInstall() {
    try {
      window.localStorage.setItem(INSTALL_DISMISS_KEY, String(Date.now()));
    } catch {
      // Sin almacenamiento disponible, solo ocultamos en esta sesión.
    }
    setShowInstall(false);
    setShowIosHelp(false);
  }

  async function handleInstallClick() {
    if (iosDevice) {
      setShowIosHelp(true);
      return;
    }
    if (!installEvent) return;

    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") {
      setShowInstall(false);
    } else {
      dismissInstall();
    }
    setInstallEvent(null);
  }

  function applyUpdate() {
    if (!waitingWorker) return;
    reloadRequested.current = true;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
    setWaitingWorker(null);
  }

  return (
    <>
      {showInstall && !isInvitation ? (
        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-[60] flex items-center gap-1 rounded-full border border-admin-border bg-white/95 p-1 pl-1.5 shadow-[0_18px_40px_-20px_rgba(23,32,26,0.55)] backdrop-blur">
          <Button type="button" size="sm" onClick={handleInstallClick} className="rounded-full">
            <Download className="h-4 w-4" />
            Instalar app
          </Button>
          <button
            type="button"
            onClick={dismissInstall}
            aria-label="Ocultar sugerencia de instalación"
            title="Ocultar"
            className="inline-flex size-9 items-center justify-center rounded-full text-admin-muted transition hover:bg-admin-bg hover:text-admin-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {waitingWorker ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[70] mx-auto flex max-w-md flex-col gap-3 rounded-2xl border border-admin-border bg-white p-4 shadow-2xl sm:flex-row sm:items-center"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-admin-ink">Nueva versión disponible</p>
            <p className="mt-0.5 text-xs text-admin-muted">
              Actualiza para cargar las últimas mejoras.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" onClick={applyUpdate} className="flex-1 sm:flex-none">
              <RefreshCw className="h-4 w-4" />
              Actualizar
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              onClick={() => setWaitingWorker(null)}
              aria-label="Posponer actualización"
              title="Después"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : null}

      {showIosHelp ? (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/45 p-4 backdrop-blur-sm sm:items-center"
          role="presentation"
          onClick={dismissInstall}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="w-full max-w-sm rounded-3xl border border-admin-border bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-dark/10 text-sage-dark">
              <Share className="h-5 w-5" />
            </span>
            <h2 id="ios-install-title" className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
              Instalar en tu iPhone o iPad
            </h2>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-admin-muted">
              <li>1. Toca el botón Compartir en Safari.</li>
              <li>2. Elige “Añadir a pantalla de inicio”.</li>
              <li>3. Toca “Añadir” para abrir Invitaciones como app.</li>
            </ol>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={dismissInstall}>
                No mostrar de nuevo
              </Button>
              <Button type="button" onClick={() => setShowIosHelp(false)}>
                Entendido
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
