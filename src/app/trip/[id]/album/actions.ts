"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface AlbumActionResult {
  ok: boolean;
  message?: string;
}

export interface PhotoRecordWithUrl {
  id: string;
  trip_id: string;
  uploaded_by_member_id: string;
  uploader_name: string;
  storage_path: string;
  caption: string | null;
  created_at: string;
  signed_url: string | null;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const STORAGE_KEY_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/[A-Za-z0-9._-]{1,140}$/i;

async function getVerifiedMembership(tripId: string) {
  if (!UUID_REGEX.test(tripId)) {
    return { error: "Invalid trip identifier." as const };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to access this album." as const };
  }

  const { data: member, error } = await supabase
    .from("trip_members")
    .select("id, user_id, display_name, role")
    .eq("trip_id", tripId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !member) {
    return {
      error: "Only trip members can access or modify this photo album.",
    };
  }

  return { supabase, userId: user.id, member };
}

export async function createPhotoMetadataAction(params: {
  tripId: string;
  storagePath: string;
  caption?: string | null;
}): Promise<AlbumActionResult & { photo?: PhotoRecordWithUrl }> {
  const auth = await getVerifiedMembership(params.tripId);
  if ("error" in auth) {
    return { ok: false, message: auth.error };
  }

  const cleanPath = String(params.storagePath ?? "").trim();
  const expectedPrefix = `${params.tripId}/`;

  if (
    !cleanPath.startsWith(expectedPrefix) ||
    cleanPath.includes("..") ||
    !STORAGE_KEY_PATTERN.test(cleanPath)
  ) {
    return { ok: false, message: "Invalid photo storage path for this trip." };
  }

  const rawCaption = String(params.caption ?? "")
    .trim()
    .replace(/\s+/g, " ");

  if (rawCaption.length > 240) {
    return {
      ok: false,
      message: "Captions must be 240 characters or fewer.",
    };
  }

  const { data: inserted, error: insertError } = await auth.supabase
    .from("photos")
    .insert({
      trip_id: params.tripId,
      uploaded_by_member_id: auth.member.id,
      storage_path: cleanPath,
      caption: rawCaption || null,
    })
    .select("id, trip_id, uploaded_by_member_id, storage_path, caption, created_at")
    .single();

  if (insertError || !inserted) {
    return {
      ok: false,
      message: "Couldn't save photo details. Please try again.",
    };
  }

  const { data: signed } = await auth.supabase.storage
    .from("trip-photos")
    .createSignedUrl(inserted.storage_path, 3600);

  revalidatePath(`/trip/${params.tripId}/album`);

  return {
    ok: true,
    photo: {
      ...inserted,
      uploader_name: auth.member.display_name,
      signed_url: signed?.signedUrl ?? null,
    },
  };
}

export async function refreshSignedUrlsAction(
  tripId: string,
  storagePaths: string[]
): Promise<{ ok: boolean; urls: Record<string, string> }> {
  const auth = await getVerifiedMembership(tripId);
  if ("error" in auth) {
    return { ok: false, urls: {} };
  }

  const prefix = `${tripId}/`;
  const validPaths = Array.from(
    new Set(
      storagePaths
        .map((p) => String(p).trim())
        .filter(
          (p) => p.startsWith(prefix) && !p.includes("..") && STORAGE_KEY_PATTERN.test(p)
        )
    )
  ).slice(0, 60);

  if (validPaths.length === 0) {
    return { ok: true, urls: {} };
  }

  const { data, error } = await auth.supabase.storage
    .from("trip-photos")
    .createSignedUrls(validPaths, 3600);

  if (error || !data) {
    return { ok: false, urls: {} };
  }

  const urls: Record<string, string> = {};
  for (const entry of data) {
    if (entry.path && entry.signedUrl) {
      urls[entry.path] = entry.signedUrl;
    }
  }

  return { ok: true, urls };
}

export async function deleteTripPhotoAction(
  tripId: string,
  photoId: string
): Promise<AlbumActionResult> {
  const auth = await getVerifiedMembership(tripId);
  if ("error" in auth) {
    return { ok: false, message: auth.error };
  }

  if (!UUID_REGEX.test(photoId)) {
    return { ok: false, message: "Invalid photo identifier." };
  }

  const { data: photoRow, error: fetchError } = await auth.supabase
    .from("photos")
    .select("id, trip_id, uploaded_by_member_id, storage_path")
    .eq("id", photoId)
    .eq("trip_id", tripId)
    .maybeSingle();

  if (fetchError || !photoRow) {
    return { ok: false, message: "Photo not found in this trip album." };
  }

  const isUploader = photoRow.uploaded_by_member_id === auth.member.id;
  const isCreator = auth.member.role === "owner";

  if (!isUploader && !isCreator) {
    return {
      ok: false,
      message:
        "You can only delete your own photos unless you are the trip creator.",
    };
  }

  // Delete metadata row (RLS enforces uploader or trip owner)
  const { error: deleteDbError } = await auth.supabase
    .from("photos")
    .delete()
    .eq("id", photoRow.id)
    .eq("trip_id", tripId);

  if (deleteDbError) {
    return {
      ok: false,
      message: "Couldn't remove photo from the album. Please try again.",
    };
  }

  // Remove underlying private file from Supabase Storage
  await auth.supabase.storage
    .from("trip-photos")
    .remove([photoRow.storage_path]);

  revalidatePath(`/trip/${tripId}/album`);
  return { ok: true };
}