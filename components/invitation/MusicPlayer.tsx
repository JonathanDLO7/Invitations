"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Music2, Pause } from "lucide-react";

type MusicPlayerProps = {
  src: string;
  title?: string;
};

export function MusicPlayer({ src, title }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      await audio.play();
      setFailed(false);
    } catch {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = 0.45;
    }

    const handleOpened = () => {
      void play();
    };

    window.addEventListener("invitation:opened", handleOpened);
    return () => window.removeEventListener("invitation:opened", handleOpened);
  }, [play]);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      void play();
    } else {
      audio.pause();
    }
  }

  const label = failed
    ? "No se pudo reproducir la música"
    : playing
      ? "Pausar música de fondo"
      : "Reproducir música de fondo";

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setFailed(true);
          setPlaying(false);
        }}
      />

      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
        <button
          type="button"
          onClick={toggle}
          aria-label={label}
          aria-pressed={playing}
          title={failed ? label : title || label}
          disabled={failed}
          className="flex h-12 items-center gap-2 rounded-full border border-gold/50 bg-cream/95 px-4 text-ink shadow-[0_12px_30px_-18px_rgba(46,42,37,0.9)] backdrop-blur transition hover:bg-gold hover:text-cream disabled:cursor-not-allowed disabled:opacity-60"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Music2 className="h-4 w-4" />}
          <span className="text-[0.62rem] font-medium uppercase tracking-[0.22em]">
            {failed ? "Sin audio" : playing ? "Pausar" : "Música"}
          </span>
        </button>

        {failed ? (
          <p
            role="status"
            className="max-w-[16rem] rounded-lg border border-gold/30 bg-cream/95 px-3 py-2 text-right text-[0.65rem] leading-relaxed text-taupe shadow-sm backdrop-blur"
          >
            No se pudo reproducir la música. Revisa el enlace en Plantilla.
          </p>
        ) : null}
      </div>
    </>
  );
}
