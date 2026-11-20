"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { ZodError } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { Monogram } from "@/components/invitation/Monogram";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  galleryLayouts,
  weddingConfigSchema,
  type WeddingConfig,
} from "@/lib/templates/wedding-classic/schema";
import {
  monogramStyleLabels,
  monogramStyles,
  resolveMonogram,
} from "@/lib/templates/wedding-classic/monogram";
import { isYouTubeUrl } from "@/lib/templates/music";
import { cn } from "@/lib/utils";
import {
  contrastRatio,
  defaultPalette,
  palettePresets,
  paletteRoles,
  paletteToCssVars,
  palettesEqual,
  type Palette,
} from "@/lib/templates/wedding-classic/palette";
import { initialActionState, type ActionState } from "@/lib/validation/common";
import { FormField } from "../form-field";
import { AudioUploader } from "./audio-uploader";
import { ImageUploader } from "./image-uploader";

type TemplateEditorProps = {
  eventId: string;
  initialConfig: WeddingConfig;
  wasInvalid: boolean;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
};

type SectionProps = {
  title: string;
  description: string;
  toggle?: React.ReactNode;
  children: React.ReactNode;
};

const sectionIds: Record<string, string> = {
  Festejados: "section-festejados",
  Paleta: "section-paleta",
  Apertura: "section-apertura",
  Música: "section-musica",
  Hero: "section-hero",
  Historia: "section-historia",
  "Versículo": "section-versiculo",
  Galería: "section-galeria",
  Itinerario: "section-itinerario",
  "Código de vestimenta": "section-vestimenta",
  "Mesas de regalos": "section-regalos",
  RSVP: "section-rsvp",
  Visibilidad: "section-visibilidad",
};

const sectionLinks = [
  { label: "Festejados", id: "section-festejados" },
  { label: "Paleta", id: "section-paleta" },
  { label: "Apertura", id: "section-apertura" },
  { label: "Música", id: "section-musica" },
  { label: "Hero", id: "section-hero" },
  { label: "Historia", id: "section-historia" },
  { label: "Versículo", id: "section-versiculo" },
  { label: "Galería", id: "section-galeria" },
  { label: "Itinerario", id: "section-itinerario" },
  { label: "Vestimenta", id: "section-vestimenta" },
  { label: "Regalos", id: "section-regalos" },
  { label: "RSVP", id: "section-rsvp" },
  { label: "Visibilidad", id: "section-visibilidad" },
];

const sectionByRoot: Record<string, string> = {
  couple: "section-festejados",
  hero: "section-hero",
  story: "section-historia",
  verse: "section-versiculo",
  gallery: "section-galeria",
  galleryLayout: "section-galeria",
  itinerary: "section-itinerario",
  dressCode: "section-vestimenta",
  gifts: "section-regalos",
  rsvp: "section-rsvp",
  palette: "section-paleta",
  intro: "section-apertura",
  music: "section-musica",
  footer: "section-festejados",
  sections: "section-visibilidad",
};

const fieldLabels: Record<string, string> = {
  firstName: "nombre principal",
  secondName: "segundo nombre",
  monogram: "monograma",
  monogramStyle: "estilo de monograma",
  tagline: "frase",
  city: "ciudad",
  heroImageUrl: "imagen principal",
  eyebrow: "etiqueta superior",
  title: "título",
  body: "texto",
  text: "texto",
  reference: "referencia",
  galleryLayout: "diseño de galería",
  src: "imagen",
  alt: "descripción",
  time: "hora",
  description: "descripción",
  label: "nombre",
  url: "URL",
  note: "nota",
  contactName: "nombre de contacto",
  contactPhone: "teléfono de contacto",
  prompt: "texto de apertura",
  sealText: "texto del sello",
  closing: "cierre",
  enabled: "activar",
};

const DEFAULT_STORY_BODY =
  "Comparte aquí lo que este día significa para ti y tu familia, y los momentos que quieres recordar.";

const DEFAULT_DRESS_CODE =
  "Formal. Revisa con los festejados los colores reservados para esta celebración.";

type ConfigIssue = {
  label: string;
  message: string;
  sectionId: string;
};

function cleanConfig(config: WeddingConfig): WeddingConfig {
  return {
    ...config,
    gallery: config.gallery.filter((image) => image.src.trim()),
    itinerary: config.itinerary.filter(
      (item) => item.time.trim() || item.title.trim() || (item.description ?? "").trim(),
    ),
    gifts: config.gifts.filter(
      (gift) => gift.label.trim() || gift.url.trim() || (gift.description ?? "").trim(),
    ),
  };
}

function describeIssues(error: ZodError): ConfigIssue[] {
  return error.issues.map((issue) => {
    const root = String(issue.path[0] ?? "");
    const index = typeof issue.path[1] === "number" ? issue.path[1] : null;
    const field = String(issue.path[issue.path.length - 1] ?? "");
    const fieldLabel = fieldLabels[field] ?? field;
    let label = fieldLabel;

    if (root === "couple") label = `Festejados · ${fieldLabel}`;
    if (root === "hero") label = `Hero · ${fieldLabel}`;
    if (root === "story") label = `Historia · ${fieldLabel}`;
    if (root === "verse") label = `Versículo · ${fieldLabel}`;
    if (root === "gallery") {
      label = `Galería · imagen ${index !== null ? index + 1 : ""} (${fieldLabel})`;
    }
    if (root === "itinerary") {
      label = `Itinerario · fila ${index !== null ? index + 1 : ""} (${fieldLabel})`;
    }
    if (root === "dressCode") label = `Vestimenta · ${fieldLabel}`;
    if (root === "gifts") {
      label = `Mesa de regalos · fila ${index !== null ? index + 1 : ""} (${fieldLabel})`;
    }
    if (root === "rsvp") label = `RSVP · ${fieldLabel}`;
    if (root === "palette") label = `Paleta · ${field}`;
    if (root === "intro") label = `Apertura · ${fieldLabel}`;
    if (root === "music") label = `Música · ${fieldLabel}`;
    if (root === "footer") label = `Festejados · ${fieldLabel}`;
    if (root === "sections") label = `Visibilidad · ${field}`;

    return {
      label,
      message: issue.message,
      sectionId: sectionByRoot[root] ?? "section-festejados",
    };
  });
}

function EditorSection({ title, description, toggle, children }: SectionProps) {
  return (
    <section
      id={sectionIds[title] ?? title.toLowerCase()}
      className="scroll-mt-24 space-y-5 rounded-xl border border-admin-border bg-admin-bg/60 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold tracking-tight text-2xl text-admin-ink">{title}</h2>
          <p className="mt-1 text-xs text-admin-muted">{description}</p>
        </div>
        {toggle}
      </div>
      {children}
    </section>
  );
}

function Toggle({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id} className="text-xs text-admin-muted">
        {label}
      </Label>
    </div>
  );
}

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

export function TemplateEditor({
  eventId,
  initialConfig,
  wasInvalid,
  action,
}: TemplateEditorProps) {
  const [config, setConfig] = useState<WeddingConfig>(initialConfig);
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const [clientIssues, setClientIssues] = useState<ConfigIssue[]>([]);
  const [newAlt, setNewAlt] = useState("");

  function updateCouple(patch: Partial<WeddingConfig["couple"]>) {
    setConfig((current) => ({ ...current, couple: { ...current.couple, ...patch } }));
  }

  function updateHero(patch: Partial<WeddingConfig["hero"]>) {
    setConfig((current) => ({ ...current, hero: { ...current.hero, ...patch } }));
  }

  function updatePalette(patch: Partial<Palette>) {
    setConfig((current) => ({ ...current, palette: { ...current.palette, ...patch } }));
  }

  function updateIntro(patch: Partial<WeddingConfig["intro"]>) {
    setConfig((current) => ({ ...current, intro: { ...current.intro, ...patch } }));
  }

  function updateMusic(patch: Partial<WeddingConfig["music"]>) {
    setConfig((current) => ({ ...current, music: { ...current.music, ...patch } }));
  }

  function updateFooter(patch: Partial<WeddingConfig["footer"]>) {
    setConfig((current) => ({ ...current, footer: { ...current.footer, ...patch } }));
  }

  function updateVerse(patch: Partial<WeddingConfig["verse"]>) {
    setConfig((current) => ({ ...current, verse: { ...current.verse, ...patch } }));
  }

  function updateGalleryLayout(layout: WeddingConfig["galleryLayout"]) {
    setConfig((current) => ({ ...current, galleryLayout: layout }));
  }

  function updateSection(key: keyof WeddingConfig["sections"], value: boolean) {
    setConfig((current) => ({
      ...current,
      sections: { ...current.sections, [key]: value },
    }));
  }

  function setStoryEnabled(enabled: boolean) {
    setConfig((current) => ({
      ...current,
      story: enabled
        ? {
            title: current.story?.title ?? "Nuestra historia",
            body: current.story?.body?.trim() ? current.story.body : DEFAULT_STORY_BODY,
          }
        : undefined,
      sections: { ...current.sections, story: enabled },
    }));
  }

  function setDressCodeEnabled(enabled: boolean) {
    setConfig((current) => ({
      ...current,
      dressCode: enabled
        ? {
            title: current.dressCode?.title ?? "Código de vestimenta",
            description: current.dressCode?.description?.trim()
              ? current.dressCode.description
              : DEFAULT_DRESS_CODE,
          }
        : undefined,
      sections: { ...current.sections, dressCode: enabled },
    }));
  }

  function updateGallery(index: number, patch: Partial<WeddingConfig["gallery"][number]>) {
    setConfig((current) => ({
      ...current,
      gallery: current.gallery.map((image, imageIndex) =>
        imageIndex === index ? { ...image, ...patch } : image,
      ),
    }));
  }

  function removeGallery(index: number) {
    setConfig((current) => ({
      ...current,
      gallery: current.gallery.filter((_, imageIndex) => imageIndex !== index),
    }));
  }

  function updateItinerary(index: number, patch: Partial<WeddingConfig["itinerary"][number]>) {
    setConfig((current) => ({
      ...current,
      itinerary: current.itinerary.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  function updateGift(index: number, patch: Partial<WeddingConfig["gifts"][number]>) {
    setConfig((current) => ({
      ...current,
      gifts: current.gifts.map((gift, giftIndex) =>
        giftIndex === index ? { ...gift, ...patch } : gift,
      ),
    }));
  }

  function updateRsvp(patch: Partial<WeddingConfig["rsvp"]>) {
    setConfig((current) => ({ ...current, rsvp: { ...current.rsvp, ...patch } }));
  }

  const configForSave = cleanConfig(config);
  const monogramPreview = config.couple.monogram?.trim() || resolveMonogram(config.couple);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const result = weddingConfigSchema.safeParse(configForSave);
    const issues = result.success ? [] : describeIssues(result.error);

    if (configForSave.music.enabled && isYouTubeUrl(configForSave.music.url)) {
      issues.push({
        label: "Música · enlace",
        message:
          "YouTube no se reproduce como música de fondo. Sube un MP3/M4A o usa un enlace directo de audio.",
        sectionId: "section-musica",
      });
    }

    if (issues.length > 0) {
      event.preventDefault();
      setClientIssues(issues);
      const first = issues[0];
      if (first) {
        window.requestAnimationFrame(() => {
          document
            .getElementById(first.sectionId)
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
      return;
    }

    setClientIssues([]);
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} className="space-y-6">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="config" value={JSON.stringify(configForSave)} />

      {wasInvalid ? (
        <Alert>
          <AlertDescription>
            La configuración guardada no era válida y se cargaron valores por defecto. Revisa y
            guarda para corregirla.
          </AlertDescription>
        </Alert>
      ) : null}

      {clientIssues.length > 0 ? (
        <Alert variant="destructive">
          <AlertDescription>
            <p className="font-medium">
              No se guardó. Revisa {clientIssues.length}{" "}
              {clientIssues.length === 1 ? "campo" : "campos"}:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
              {clientIssues.map((issue, index) => (
                <li key={`${issue.sectionId}-${index}`}>
                  <a href={`#${issue.sectionId}`} className="underline underline-offset-2">
                    {issue.label}
                  </a>
                  : {issue.message}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}

      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          <AlertDescription>
            {state.message}
            {state.fieldErrors ? (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                {Object.entries(state.fieldErrors).map(([field, messages]) =>
                  messages[0] ? (
                    <li key={field}>
                      <span className="font-medium">{field}</span>: {messages[0]}
                    </li>
                  ) : null,
                )}
              </ul>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}

      <nav className="flex flex-wrap items-center gap-2 rounded-xl border border-admin-border bg-white/60 p-3 text-xs">
        <span className="px-1 uppercase tracking-[0.2em] text-sage-dark">Ir a</span>
        {sectionLinks.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className="rounded-full border border-admin-border px-3 py-1 text-admin-muted transition hover:border-slate-300 hover:text-admin-ink"
          >
            {link.label}
          </a>
        ))}
      </nav>

      <EditorSection
        title="Festejados"
        description="Nombres que se mostrarán en la invitación y el sobre."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField htmlFor="firstName" label="Nombre principal" required>
            <Input
              id="firstName"
              value={config.couple.firstName}
              onChange={(event) => updateCouple({ firstName: event.target.value })}
              className="h-10"
            />
          </FormField>
          <FormField htmlFor="secondName" label="Segundo nombre (opcional)">
            <Input
              id="secondName"
              value={config.couple.secondName}
              onChange={(event) => updateCouple({ secondName: event.target.value })}
              className="h-10"
            />
          </FormField>
          <FormField htmlFor="monogram" label="Monograma" hint="Ej. J & X. Opcional.">
            <Input
              id="monogram"
              value={config.couple.monogram ?? ""}
              onChange={(event) => updateCouple({ monogram: event.target.value || undefined })}
              className="h-10"
            />
          </FormField>
          <div className="sm:col-span-2">
            <Label className="text-xs">Estilo del monograma</Label>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {monogramStyles.map((style) => {
                const selected = config.couple.monogramStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => updateCouple({ monogramStyle: style })}
                    aria-pressed={selected}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl border bg-white/70 px-3 py-4 text-xs transition",
                      selected
                        ? "border-sage-dark ring-1 ring-sage-dark/30"
                        : "border-admin-border hover:border-slate-300",
                    )}
                  >
                    <span
                      className="flex h-16 items-center justify-center"
                      style={paletteToCssVars(config.palette) as React.CSSProperties}
                    >
                      <Monogram
                        text={monogramPreview}
                        monogramStyle={style}
                        variant="footer"
                        size="sm"
                      />
                    </span>
                    <span
                      className={cn(
                        selected ? "font-medium text-sage-dark" : "text-admin-muted",
                      )}
                    >
                      {monogramStyleLabels[style]}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-admin-muted">
              Se aplica al sello del sobre y al pie de la invitación.
            </p>
          </div>
          <FormField htmlFor="tagline" label="Frase">
            <Input
              id="tagline"
              value={config.couple.tagline}
              onChange={(event) => updateCouple({ tagline: event.target.value })}
              className="h-10"
            />
          </FormField>
          <FormField
            htmlFor="footerClosing"
            label="Cierre del pie"
            hint="Ej. Con cariño, / Con gusto,"
          >
            <Input
              id="footerClosing"
              value={config.footer.closing}
              onChange={(event) => updateFooter({ closing: event.target.value })}
              className="h-10"
            />
          </FormField>
        </div>
      </EditorSection>

      <EditorSection
        title="Hero"
        description="Ciudad y fotografía principal de la invitación."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField htmlFor="city" label="Ciudad" required>
            <Input
              id="city"
              value={config.hero.city}
              onChange={(event) => updateHero({ city: event.target.value })}
              className="h-10"
            />
          </FormField>
          <FormField
            htmlFor="eyebrow"
            label="Etiqueta superior"
            hint="Ej. Nuestra boda, Mis XV años, Mi cumpleaños."
          >
            <Input
              id="eyebrow"
              value={config.hero.eyebrow ?? ""}
              onChange={(event) => updateHero({ eyebrow: event.target.value || undefined })}
              placeholder="Nuestra celebración"
              maxLength={48}
              className="h-10"
            />
          </FormField>
          <div className="sm:col-span-2">
            <Label className="text-xs">Imagen principal</Label>
            <div className="mt-2">
              <ImageUploader
                eventId={eventId}
                kind="hero"
                value={config.hero.heroImageUrl ?? ""}
                onChange={(url) => updateHero({ heroImageUrl: url || undefined })}
                label="Imagen principal"
              />
            </div>
          </div>
        </div>
      </EditorSection>

      <EditorSection
        title="Paleta"
        description="Colores de la invitación. Solo afecta la invitación, no el panel."
      >
        <div className="flex flex-wrap items-center gap-2">
          {palettePresets.map((preset) => (
            <Button
              key={preset.key}
              type="button"
              size="sm"
              variant={palettesEqual(config.palette, preset.palette) ? "default" : "outline"}
              onClick={() => setConfig((current) => ({ ...current, palette: preset.palette }))}
            >
              {preset.name}
            </Button>
          ))}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setConfig((current) => ({ ...current, palette: defaultPalette }))}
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
              value={config.palette[role.key]}
              onChange={(value) =>
                updatePalette({ [role.key]: value } as Partial<Palette>)
              }
            />
          ))}
        </div>

        <ContrastSummary palette={config.palette} />
      </EditorSection>

      <EditorSection
        title="Apertura"
        description="Sobre animado que se muestra antes de la invitación."
        toggle={
          <Toggle
            id="intro-enabled"
            label="Activar"
            checked={config.intro.enabled}
            onChange={(checked) => updateIntro({ enabled: checked })}
          />
        }
      >
        {config.intro.enabled ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              htmlFor="introPrompt"
              label="Texto de apertura"
              className="sm:col-span-2"
            >
              <Input
                id="introPrompt"
                value={config.intro.prompt}
                onChange={(event) => updateIntro({ prompt: event.target.value })}
                className="h-10"
              />
            </FormField>
            <FormField
              htmlFor="introSeal"
              label="Texto del sello"
              hint="Si lo dejas vacío se usa el monograma de los festejados."
            >
              <Input
                id="introSeal"
                value={config.intro.sealText ?? ""}
                onChange={(event) =>
                  updateIntro({ sealText: event.target.value || undefined })
                }
                maxLength={12}
                className="h-10"
              />
            </FormField>
            <p className="text-xs text-admin-muted-foreground sm:col-span-2">
              Se muestra en cada visita. Se abre con tap, clic o deslizando hacia arriba.
            </p>
          </div>
        ) : (
          <p className="text-sm text-admin-muted">
            Activa la apertura para mostrar el sobre antes de la invitación.
          </p>
        )}
      </EditorSection>

      <EditorSection
        title="Música"
        description="Música de fondo para la invitación. Se reproduce al abrir el sobre o con el botón flotante."
        toggle={
          <Toggle
            id="music-enabled"
            label="Activar"
            checked={config.music.enabled}
            onChange={(checked) => updateMusic({ enabled: checked })}
          />
        }
      >
        {config.music.enabled ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <AudioUploader
                eventId={eventId}
                value={config.music.url ?? ""}
                onChange={(url) =>
                  updateMusic({ url: url || undefined, enabled: url ? true : false })
                }
              />
            </div>
            <FormField
              htmlFor="musicUrl"
              label="Enlace directo (opcional)"
              hint="También puedes pegar un enlace https a un MP3/M4A."
              className="sm:col-span-2"
            >
              <Input
                id="musicUrl"
                type="url"
                value={config.music.url ?? ""}
                onChange={(event) =>
                  updateMusic({
                    url: event.target.value || undefined,
                    enabled: Boolean(event.target.value),
                  })
                }
                placeholder="https://.../cancion.mp3"
                className="h-10"
              />
            </FormField>
            {isYouTubeUrl(config.music.url) ? (
              <p className="text-xs text-destructive sm:col-span-2">
                Los enlaces de YouTube no se reproducen como audio de fondo. Usa un MP3/M4A o un
                enlace directo de audio.
              </p>
            ) : null}
            <p className="text-xs text-admin-muted-foreground sm:col-span-2">
              YouTube, Spotify y Apple Music no se pueden usar. Opciones de música libre:{" "}
              <a
                href="https://pixabay.com/music/"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                Pixabay Music
              </a>
              ,{" "}
              <a
                href="https://uppbeat.io/"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                Uppbeat
              </a>
              ,{" "}
              <a
                href="https://freemusicarchive.org/"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                Free Music Archive
              </a>{" "}
              y{" "}
              <a
                href="https://chosic.com/"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                Chosic
              </a>
              .
            </p>
            <FormField htmlFor="musicTitle" label="Título (opcional)" className="sm:col-span-2">
              <Input
                id="musicTitle"
                value={config.music.title ?? ""}
                onChange={(event) => updateMusic({ title: event.target.value || undefined })}
                placeholder="Ej. Nuestra canción"
                maxLength={100}
                className="h-10"
              />
            </FormField>
          </div>
        ) : (
          <p className="text-sm text-admin-muted">
            Activa la música para subir un archivo o pegar un enlace directo.
          </p>
        )}
      </EditorSection>

      <EditorSection
        title="Historia"
        description="Un mensaje de los festejados."
        toggle={
          <Toggle
            id="section-story"
            label="Incluir"
            checked={Boolean(config.story)}
            onChange={setStoryEnabled}
          />
        }
      >
        {config.story ? (
          <div className="space-y-5">
            <FormField htmlFor="storyTitle" label="Título">
              <Input
                id="storyTitle"
                value={config.story.title}
                onChange={(event) =>
                  setConfig((current) => ({
                    ...current,
                    story: current.story
                      ? { ...current.story, title: event.target.value }
                      : current.story,
                  }))
                }
                className="h-10"
              />
            </FormField>
            <FormField htmlFor="storyBody" label="Texto" required>
              <Textarea
                id="storyBody"
                value={config.story.body}
                onChange={(event) =>
                  setConfig((current) => ({
                    ...current,
                    story: current.story
                      ? { ...current.story, body: event.target.value }
                      : current.story,
                  }))
                }
                rows={5}
              />
            </FormField>
          </div>
        ) : (
          <p className="text-sm text-admin-muted">Activa la sección para agregar la historia.</p>
        )}
      </EditorSection>

      <EditorSection
        title="Versículo"
        description="Texto bíblico que se muestra después de Historia y antes de la galería."
        toggle={
          <Toggle
            id="section-verse"
            label="Mostrar"
            checked={config.sections.verse}
            onChange={(checked) => updateSection("verse", checked)}
          />
        }
      >
        {config.sections.verse ? (
          <div className="space-y-5">
            <FormField htmlFor="verseText" label="Texto" required>
              <Textarea
                id="verseText"
                value={config.verse.text}
                onChange={(event) => updateVerse({ text: event.target.value })}
                rows={6}
              />
            </FormField>
            <FormField
              htmlFor="verseReference"
              label="Referencia"
              hint="Ej. 1 Corintios 13:4-7"
              required
            >
              <Input
                id="verseReference"
                value={config.verse.reference}
                onChange={(event) => updateVerse({ reference: event.target.value })}
                maxLength={80}
                className="h-10"
              />
            </FormField>
          </div>
        ) : (
          <p className="text-sm text-admin-muted">
            Activa el versículo para mostrar la sección bíblica.
          </p>
        )}
      </EditorSection>

      <EditorSection
        title="Galería"
        description="Fotos de los festejados o del evento."
        toggle={
          <Toggle
            id="section-gallery"
            label="Mostrar"
            checked={config.sections.gallery}
            onChange={(checked) => updateSection("gallery", checked)}
          />
        }
      >
        <div className="space-y-2">
          <Label>Diseño de la galería</Label>
          <div className="flex flex-wrap gap-2">
            {galleryLayouts.map((layout) => (
              <Button
                key={layout}
                type="button"
                size="sm"
                variant={config.galleryLayout === layout ? "default" : "outline"}
                onClick={() => updateGalleryLayout(layout)}
              >
                {layout === "carousel" ? "Carrusel" : "Cuadrícula"}
              </Button>
            ))}
          </div>
          <p className="text-xs text-admin-muted">
            En carrusel se ven 3 fotos en desktop, 2 en tablet y 1 en móvil; rota
            automáticamente y puedes usar flechas o miniaturas. En cualquier diseño, haz clic en
            una foto para verla completa y cambiar entre todas.
          </p>
        </div>
        <div className="space-y-4">
          {config.gallery.map((image, index) => (
            <div
              key={`${image.src}-${index}`}
              className="grid gap-3 rounded-xl border border-admin-border bg-white/60 p-3 sm:grid-cols-[180px_1fr]"
            >
              <ImageUploader
                eventId={eventId}
                kind="gallery"
                value={image.src}
                onChange={(url) =>
                  url ? updateGallery(index, { src: url }) : removeGallery(index)
                }
                label={`Imagen ${index + 1}`}
                aspectClassName="aspect-[3/4]"
              />
              <div className="space-y-3">
                <FormField htmlFor={`gallery-alt-${index}`} label="Descripción" required>
                  <Input
                    id={`gallery-alt-${index}`}
                    value={image.alt}
                    onChange={(event) => updateGallery(index, { alt: event.target.value })}
                    className="h-10"
                  />
                </FormField>
                <Button type="button" variant="ghost" size="sm" onClick={() => removeGallery(index)}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Quitar de la galería
                </Button>
              </div>
            </div>
          ))}

          <div className="grid gap-3 rounded-xl border border-dashed border-admin-border p-3 sm:grid-cols-[180px_1fr]">
            <ImageUploader
              eventId={eventId}
              kind="gallery"
              value=""
              onChange={(url) => {
                if (!url) return;
                setConfig((current) => ({
                  ...current,
                  gallery: [...current.gallery, { src: url, alt: newAlt.trim() || "Galería" }],
                  sections: { ...current.sections, gallery: true },
                }));
                setNewAlt("");
              }}
              label="Nueva imagen"
              aspectClassName="aspect-[3/4]"
            />
            <div className="space-y-3">
              <FormField htmlFor="new-gallery-alt" label="Descripción de la nueva imagen">
                <Input
                  id="new-gallery-alt"
                  value={newAlt}
                  onChange={(event) => setNewAlt(event.target.value)}
                  placeholder="Ej. Nuestro compromiso"
                  className="h-10"
                />
              </FormField>
              <p className="text-xs text-admin-muted">
                Sube una imagen para agregarla a la galería.
              </p>
            </div>
          </div>
        </div>
      </EditorSection>

      <EditorSection
        title="Itinerario"
        description="Momentos y horarios del evento."
        toggle={
          <Toggle
            id="section-itinerary"
            label="Mostrar"
            checked={config.sections.itinerary}
            onChange={(checked) => updateSection("itinerary", checked)}
          />
        }
      >
        <div className="space-y-3">
          {config.itinerary.map((item, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-xl border border-admin-border bg-white/60 p-3 sm:grid-cols-[110px_1fr_1fr_auto]"
            >
              <Input
                value={item.time}
                onChange={(event) => updateItinerary(index, { time: event.target.value })}
                placeholder="17:00"
                className="h-10"
                aria-label="Hora"
              />
              <Input
                value={item.title}
                onChange={(event) => updateItinerary(index, { title: event.target.value })}
                placeholder="Ceremonia"
                className="h-10"
                aria-label="Título"
              />
              <Input
                value={item.description ?? ""}
                onChange={(event) => updateItinerary(index, { description: event.target.value })}
                placeholder="Descripción"
                className="h-10"
                aria-label="Descripción"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() =>
                  setConfig((current) => ({
                    ...current,
                    itinerary: current.itinerary.filter((_, itemIndex) => itemIndex !== index),
                  }))
                }
                aria-label="Quitar momento"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setConfig((current) => ({
                ...current,
                itinerary: [...current.itinerary, { time: "", title: "", description: "" }],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Agregar momento
          </Button>
        </div>
      </EditorSection>

      <EditorSection
        title="Código de vestimenta"
        description="Indicaciones para los invitados."
        toggle={
          <Toggle
            id="section-dress-code"
            label="Incluir"
            checked={Boolean(config.dressCode)}
            onChange={setDressCodeEnabled}
          />
        }
      >
        {config.dressCode ? (
          <div className="space-y-5">
            <FormField htmlFor="dressTitle" label="Título">
              <Input
                id="dressTitle"
                value={config.dressCode.title}
                onChange={(event) =>
                  setConfig((current) => ({
                    ...current,
                    dressCode: current.dressCode
                      ? { ...current.dressCode, title: event.target.value }
                      : current.dressCode,
                  }))
                }
                className="h-10"
              />
            </FormField>
            <FormField htmlFor="dressDescription" label="Descripción" required>
              <Textarea
                id="dressDescription"
                value={config.dressCode.description}
                onChange={(event) =>
                  setConfig((current) => ({
                    ...current,
                    dressCode: current.dressCode
                      ? { ...current.dressCode, description: event.target.value }
                      : current.dressCode,
                  }))
                }
                rows={3}
              />
            </FormField>
          </div>
        ) : (
          <p className="text-sm text-admin-muted">Activa la sección para indicar el dress code.</p>
        )}
      </EditorSection>

      <EditorSection
        title="Mesas de regalos"
        description="Enlaces externos (solo https)."
        toggle={
          <Toggle
            id="section-gifts"
            label="Mostrar"
            checked={config.sections.gifts}
            onChange={(checked) => updateSection("gifts", checked)}
          />
        }
      >
        <div className="space-y-3">
          {config.gifts.map((gift, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-xl border border-admin-border bg-white/60 p-3 sm:grid-cols-[1fr_1.3fr_1fr_auto]"
            >
              <Input
                value={gift.label}
                onChange={(event) => updateGift(index, { label: event.target.value })}
                placeholder="Liverpool"
                className="h-10"
                aria-label="Nombre de la mesa"
              />
              <Input
                value={gift.url}
                onChange={(event) => updateGift(index, { url: event.target.value })}
                placeholder="https://..."
                className="h-10"
                aria-label="URL"
              />
              <Input
                value={gift.description ?? ""}
                onChange={(event) => updateGift(index, { description: event.target.value })}
                placeholder="Descripción"
                className="h-10"
                aria-label="Descripción"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() =>
                  setConfig((current) => ({
                    ...current,
                    gifts: current.gifts.filter((_, giftIndex) => giftIndex !== index),
                  }))
                }
                aria-label="Quitar mesa de regalos"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setConfig((current) => ({
                ...current,
                gifts: [...current.gifts, { label: "", url: "", description: "" }],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Agregar mesa de regalos
          </Button>
        </div>
      </EditorSection>

      <EditorSection
        title="RSVP"
        description="Nota para los invitados y datos de contacto."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField htmlFor="rsvpNote" label="Nota" className="sm:col-span-2">
            <Textarea
              id="rsvpNote"
              value={config.rsvp.note ?? ""}
              onChange={(event) => updateRsvp({ note: event.target.value || undefined })}
              rows={3}
            />
          </FormField>
          <FormField htmlFor="contactName" label="Nombre de contacto">
            <Input
              id="contactName"
              value={config.rsvp.contactName ?? ""}
              onChange={(event) => updateRsvp({ contactName: event.target.value || undefined })}
              className="h-10"
            />
          </FormField>
          <FormField htmlFor="contactPhone" label="Teléfono de contacto">
            <Input
              id="contactPhone"
              value={config.rsvp.contactPhone ?? ""}
              onChange={(event) => updateRsvp({ contactPhone: event.target.value || undefined })}
              className="h-10"
            />
          </FormField>
        </div>
      </EditorSection>

      <EditorSection
        title="Visibilidad"
        description="Activa o desactiva secciones adicionales."
      >
        <div className="flex flex-wrap gap-6">
          <Toggle
            id="section-countdown"
            label="Cuenta regresiva"
            checked={config.sections.countdown}
            onChange={(checked) => updateSection("countdown", checked)}
          />
          <Toggle
            id="section-location"
            label="Ceremonia y festejo"
            checked={config.sections.location}
            onChange={(checked) => updateSection("location", checked)}
          />
          <Toggle
            id="section-rsvp"
            label="RSVP"
            checked={config.sections.rsvp}
            onChange={(checked) => updateSection("rsvp", checked)}
          />
        </div>
      </EditorSection>

      <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-xl border border-admin-border bg-white/95 p-3 shadow-lg backdrop-blur">
        {clientIssues.length > 0 ? (
          <div
            role="alert"
            aria-live="polite"
            className="w-full rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive"
          >
            No se guardó. Revisa {clientIssues.length}{" "}
            {clientIssues.length === 1 ? "campo" : "campos"}:{" "}
            {clientIssues
              .slice(0, 2)
              .map((issue) => issue.label)
              .join(", ")}
            {clientIssues.length > 2 ? "…" : ""}.{" "}
            <a
              href={`#${clientIssues[0]?.sectionId ?? "section-festejados"}`}
              className="underline underline-offset-2"
            >
              Ver detalles
            </a>
          </div>
        ) : null}

        {state.message && !state.ok ? (
          <p className="w-full text-xs text-destructive">{state.message}</p>
        ) : null}

        {state.ok && state.message && clientIssues.length === 0 ? (
          <p className="text-xs font-medium text-sage-dark">Cambios guardados</p>
        ) : null}

        <Button type="submit" disabled={pending} className="h-10 px-5">
          {pending ? "Guardando..." : "Guardar cambios"}
        </Button>
        <Button asChild variant="outline" className="h-10 px-5">
          <Link href={`/admin/events/${eventId}/preview`}>Ver preview</Link>
        </Button>
        <Button asChild variant="ghost" className="h-10 px-5">
          <Link href={`/admin/events/${eventId}`}>Volver al evento</Link>
        </Button>
      </div>
    </form>
  );
}
