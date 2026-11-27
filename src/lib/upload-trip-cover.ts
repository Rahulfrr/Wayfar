import { createClient } from "@/lib/supabase/client";

const MAX_COVER_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function uploadTripCoverImage(
  file: File,
  userId: string
): Promise<{ path?: string; publicUrl?: string; error?: string }> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      error: "Please select a JPG, PNG, WebP, or GIF image.",
    };
  }

  if (file.size > MAX_COVER_BYTES) {
    return {
      error: "Cover photo must be 5 MB or smaller.",
    };
  }

  const ext =
    file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
    "jpg";
  const uniqueId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const storagePath = `${userId}/${uniqueId}.${ext}`;

  const supabase = createClient();
  const { error: uploadError } = await supabase.storage
    .from("trip-covers")
    .upload(storagePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return {
      error: uploadError.message || "Could not upload cover photo.",
    };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("trip-covers").getPublicUrl(storagePath);

  return {
    path: `trip-covers/${storagePath}`,
    publicUrl,
  };
}