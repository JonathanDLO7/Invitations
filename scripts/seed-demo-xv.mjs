import { createHash, createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import QRCode from "qrcode";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const encryptionKey = process.env.GUEST_TOKEN_ENCRYPTION_KEY;
const qrSecret = process.env.QR_SIGNING_SECRET;
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

if (!url || !serviceKey || !encryptionKey || !qrSecret) {
  console.error(
    "Faltan variables: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GUEST_TOKEN_ENCRYPTION_KEY o QR_SIGNING_SECRET.",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const XV_PALETTE = {
  background: "#fdf1f3",
  cream: "#fffafb",
  soft: "#f6dde3",
  accent: "#a63f5a",
  accentDark: "#5c1f2e",
  gold: "#c79a4b",
  ink: "#3a2229",
  muted: "#7a5c64",
};

const templateConfig = {
  couple: {
    firstName: "Valeria",
    secondName: "",
    monogram: "V",
    monogramStyle: "classic",
    tagline: "Mis XV años",
  },
  hero: {
    city: "Chihuahua",
    eyebrow: "Mis XV años",
  },
  story: {
    title: "Mis XV",
    body: "Una noche para celebrar con la familia y los amigos que han estado en cada paso de mi historia.",
  },
  verse: {
    text: "Todo lo puedo en Cristo que me fortalece.",
    reference: "Filipenses 4:13",
  },
  galleryLayout: "carousel",
  gallery: [],
  itinerary: [
    { time: "18:00", title: "Misa de acción de gracias", description: "Parroquia de San José" },
    { time: "20:00", title: "Recepción", description: "Salón Emporium" },
    { time: "21:00", title: "Vals", description: "Baile de honor" },
    { time: "22:00", title: "Baile y celebración" },
  ],
  dressCode: {
    title: "Código de vestimenta",
    description: "Formal",
  },
  gifts: [],
  rsvp: {
    note: "Confirma tu asistencia antes del 31 de julio.",
    contactName: "Familia Montemayor",
    contactPhone: "+52 614 000 0000",
  },
  palette: XV_PALETTE,
  music: { enabled: false },
  footer: { closing: "Con cariño," },
  intro: { enabled: true, prompt: "Toca para abrir", sealText: "V" },
  sections: {
    countdown: true,
    story: true,
    verse: true,
    gallery: false,
    itinerary: true,
    dressCode: true,
    gifts: false,
    location: true,
    rsvp: true,
  },
};

const eventSeed = {
  slug: "xv-valeria-demo-2027",
  title: "XV Años de Valeria",
  host_names: "Valeria Montemayor",
  event_type: "quince",
  status: "active",
  event_date: "2027-08-14T19:00:00-06:00",
  timezone: "America/Mexico_City",
  rsvp_deadline: "2027-07-31T23:59:00-06:00",
  ceremony_name: "Parroquia de San José",
  ceremony_address: "Centro, Chihuahua, Chih.",
  ceremony_maps_url:
    "https://www.google.com/maps/search/?api=1&query=Parroquia+de+San+Jos%C3%A9+Chihuahua",
  ceremony_starts_at: "2027-08-14T18:00:00-06:00",
  reception_name: "Salón Emporium",
  reception_address: "Av. La Raza 1234, Chihuahua, Chih.",
  reception_maps_url:
    "https://www.google.com/maps/search/?api=1&query=Sal%C3%B3n+Emporium+Chihuahua",
  reception_starts_at: "2027-08-14T20:00:00-06:00",
  template_key: "event-generic",
  template_config: templateConfig,
};

const guestSeed = [
  {
    full_name: "Familia Montemayor",
    email: "familia.montemayor@example.com",
    phone: "+52 614 000 0001",
    passes_granted: 4,
    group_name: "Familia Montemayor",
    table_name: "Mesa 1",
    notes: "Invitado de demostración",
  },
  {
    full_name: "Primos Valeria",
    email: "primos.valeria@example.com",
    phone: "+52 614 000 0002",
    passes_granted: 2,
    group_name: "Primos",
    table_name: "Mesa 2",
    notes: "Invitado de demostración",
  },
  {
    full_name: "Amiga Sofía",
    email: "sofia.demo@example.com",
    phone: "+52 614 000 0003",
    passes_granted: 1,
    group_name: "Amigas",
    table_name: "Mesa 3",
    notes: "Invitado de demostración",
  },
];

function getEncryptionKey() {
  const key = Buffer.from(encryptionKey, "base64");
  if (key.length !== 32) {
    throw new Error("GUEST_TOKEN_ENCRYPTION_KEY debe ser base64 de 32 bytes.");
  }
  return key;
}

function encryptToken(token) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

function decryptToken(payload) {
  const [version, ivPart, tagPart, dataPart] = payload.split(".");
  if (version !== "v1" || !ivPart || !tagPart || !dataPart) return null;
  const decipher = createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivPart, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(dataPart, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

function createToken() {
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    tokenHash: createHash("sha256").update(token, "utf8").digest("hex"),
    tokenHint: token.slice(-4),
    tokenEncrypted: encryptToken(token),
  };
}

function signQr(guestId) {
  const payload = `guest:${guestId}`;
  const signature = createHmac("sha256", qrSecret).update(payload).digest("base64url");
  return `${payload}:${signature}`;
}

async function ensureClient() {
  const name = "Demo · Familia Valeria";
  const { data: existing, error } = await supabase
    .from("clients")
    .select("id")
    .eq("name", name)
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (existing) return existing.id;

  const { data, error: insertError } = await supabase
    .from("clients")
    .insert({ name, notes: "Cliente de demostración creado por seed-demo-xv" })
    .select("id")
    .single();

  if (insertError) throw insertError;
  return data.id;
}

async function ensureEvent(clientId) {
  const { data: existing, error } = await supabase
    .from("events")
    .select("id")
    .eq("slug", eventSeed.slug)
    .maybeSingle();

  if (error) throw error;

  if (existing) {
    const { error: updateError } = await supabase
      .from("events")
      .update({ ...eventSeed, client_id: clientId })
      .eq("id", existing.id);
    if (updateError) throw updateError;
    return existing.id;
  }

  const { data, error: insertError } = await supabase
    .from("events")
    .insert({ ...eventSeed, client_id: clientId })
    .select("id")
    .single();

  if (insertError) throw insertError;
  return data.id;
}

async function ensureGroups(eventId) {
  const names = [...new Set(guestSeed.map((guest) => guest.group_name))];
  const { data, error } = await supabase
    .from("guest_groups")
    .upsert(
      names.map((name) => ({ event_id: eventId, name })),
      { onConflict: "event_id,name" },
    )
    .select("id, name");

  if (error) throw error;
  return new Map((data ?? []).map((group) => [group.name, group.id]));
}

async function ensureGuest(eventId, groupId, guest) {
  const { data: existing, error } = await supabase
    .from("guests")
    .select("id, token_encrypted")
    .eq("event_id", eventId)
    .eq("email", guest.email)
    .limit(1)
    .maybeSingle();

  if (error) throw error;

  if (existing) {
    const token = existing.token_encrypted ? decryptToken(existing.token_encrypted) : null;
    if (token) {
      return { id: existing.id, token, created: false };
    }

    const generated = createToken();
    const { error: updateError } = await supabase
      .from("guests")
      .update({
        token_hash: generated.tokenHash,
        token_hint: generated.tokenHint,
        token_encrypted: generated.tokenEncrypted,
      })
      .eq("id", existing.id);
    if (updateError) throw updateError;
    return { id: existing.id, token: generated.token, created: false };
  }

  const generated = createToken();
  const { data, error: insertError } = await supabase
    .from("guests")
    .insert({
      event_id: eventId,
      group_id: groupId,
      full_name: guest.full_name,
      email: guest.email,
      phone: guest.phone,
      passes_granted: guest.passes_granted,
      passes_confirmed: 0,
      rsvp_status: "pending",
      table_name: guest.table_name,
      notes: guest.notes,
      token_hash: generated.tokenHash,
      token_hint: generated.tokenHint,
      token_encrypted: generated.tokenEncrypted,
    })
    .select("id")
    .single();

  if (insertError) throw insertError;
  return { id: data.id, token: generated.token, created: true };
}

const clientId = await ensureClient();
const eventId = await ensureEvent(clientId);
const groups = await ensureGroups(eventId);

const qrDir = path.join(process.env.TEMP ?? process.cwd(), "opencode", "demo-xv");
await mkdir(qrDir, { recursive: true });

const results = [];
for (const guest of guestSeed) {
  const groupId = groups.get(guest.group_name) ?? null;
  const ensured = await ensureGuest(eventId, groupId, guest);
  const qrPath = path.join(qrDir, `${ensured.id}.png`);
  const qrBuffer = await QRCode.toBuffer(signQr(ensured.id), {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 512,
    color: { dark: "#5c1f2e", light: "#fffafb" },
  });
  await writeFile(qrPath, qrBuffer);
  results.push({ ...guest, ...ensured, qrPath });
}

console.log("");
console.log("Evento XV demo listo");
console.log("====================");
console.log("Evento ID:", eventId);
console.log("Slug:", eventSeed.slug);
console.log("Plantilla: Moderna (event-generic)");
console.log("Paleta: XV Rosa");
console.log("Panel:", `${siteUrl}/admin/events/${eventId}`);
console.log("Preview:", `${siteUrl}/admin/events/${eventId}/preview`);
console.log("Invitados:");
for (const result of results) {
  console.log(`- ${result.full_name} (${result.passes_granted} pases)${result.created ? " [nuevo]" : " [existente]"}`);
  console.log(`  Link: ${siteUrl}/i/${result.token}`);
  console.log(`  QR:   ${result.qrPath}`);
}
console.log("");
