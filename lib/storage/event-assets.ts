"use client";

import { createClient } from "@/lib/supabase/client";

const BUCKET = "event-assets";
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_AUDIO_TYPES = [
  "audio/mpeg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Formato no válido. Usa JPG, PNG o WebP.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "La imagen supera los 5 MB.";
  }
  return null;
}

export function validateAudioFile(file: File): string | null {
  if (!ALLOWED_AUDIO_TYPES.includes(file.type)) {
    return "Formato no válido. Usa MP3, M4A, OGG o WAV.";
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return "El audio supera los 15 MB.";
  }
  return null;
}

async function uploadEventAsset(file: File, eventId: string, kind: string) {
  const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `events/${eventId}/${kind}/${crypto.randomUUID()}.${extension}`;

  const supabase = createClient();
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "3600",
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function uploadEventImage(
  file: File,
  eventId: string,
  kind: "hero" | "gallery",
) {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  return uploadEventAsset(file, eventId, kind);
}

export async function uploadEventAudio(file: File, eventId: string) {
  const validationError = validateAudioFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  return uploadEventAsset(file, eventId, "music");
}

export async function deleteEventAssetByUrl(url: string) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return;

  const path = decodeURIComponent(url.slice(index + marker.length));
  const supabase = createClient();
  await supabase.storage.from(BUCKET).remove([path]);
}

export function isManagedAssetUrl(url: string) {
  return url.includes(`/storage/v1/object/public/${BUCKET}/`);
}

export const deleteEventImageByUrl = deleteEventAssetByUrl;
export const isManagedImageUrl = isManagedAssetUrl;
