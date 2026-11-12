"use client";

import { createClient } from "@/lib/supabase/client";

const BUCKET = "event-assets";
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Formato no válido. Usa JPG, PNG o WebP.";
  }
  if (file.size > MAX_BYTES) {
    return "La imagen supera los 5 MB.";
  }
  return null;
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

  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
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

export async function deleteEventImageByUrl(url: string) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return;

  const path = decodeURIComponent(url.slice(index + marker.length));
  const supabase = createClient();
  await supabase.storage.from(BUCKET).remove([path]);
}

export function isManagedImageUrl(url: string) {
  return url.includes(`/storage/v1/object/public/${BUCKET}/`);
}
