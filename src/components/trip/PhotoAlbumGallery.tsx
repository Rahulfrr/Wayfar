"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertCircle,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ImagePlus,
  Loader2,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import {
  prepareAndCompressPhoto,
  validateRawImageFile,
} from "@/lib/photo-upload";
import { downloadSelectedPhotos } from "@/lib/download-album-photos";
import {
  createPhotoMetadataAction,
  deleteTripPhotoAction,
  refreshSignedUrlsAction,
  type PhotoRecordWithUrl,
} from "@/app/trip/[id]/album/actions";

interface UploadQueueRow {
  id: string;
  fileName: string;
  progress: number;
  status: "preparing" | "uploading" | "saving" | "done" | "error";
  error?: string;
}

interface PhotoAlbumGalleryProps {
  tripId: string;
  tripTitle: string;
  destination: string;
  currentMemberId: string;
  isTripCreator: boolean;
  initialPhotos: PhotoRecordWithUrl[];
}

function formatPhotoDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function buildDownloadFilename(
  photo: PhotoRecordWithUrl,
  index: number
): string {
  const extMatch = photo.storage_path.match(/\.(jpe?g|png|webp|gif)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
  if (photo.caption && photo.caption.trim()) {
    const slug = photo.caption
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 36);
    if (slug) {
      return `${slug}-${index + 1}.${ext}`;
    }
  }
  return `wayfar-${index + 1}.${ext}`;
}

function uploadBlobWithProgress(params: {
  supabaseUrl: string;
  publishableKey: string;
  accessToken: string;
  bucket: string;
  objectPath: string;
  file: File;
  onProgress: (pct: number) => void;
}): Promise<{ ok: boolean; errorMessage?: string }> {
  const {
    supabaseUrl,
    publishableKey,
    accessToken,
    bucket,
    objectPath,
    file,
    onProgress,
  } = params;

  const encodedPath = objectPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  const endpoint = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`;

  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint, true);
    xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
    xhr.setRequestHeader("apikey", publishableKey);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.setRequestHeader(
      "Content-Type",
      file.type || "application/octet-stream"
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(95, Math.round((event.loaded / event.total) * 95));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve({ ok: true });
      } else {
        resolve({
          ok: false,
          errorMessage:
            "Storage rejected the upload. Check membership and file rules.",
        });
      }
    };

    xhr.onerror = () => {
      resolve({
        ok: false,
        errorMessage: "Network error while uploading photo.",
      });
    };

    xhr.send(file);
  });
}

export function PhotoAlbumGallery({
  tripId,
  tripTitle,
  destination,
  currentMemberId,
  isTripCreator,
  initialPhotos,
}: PhotoAlbumGalleryProps) {
  const [photos, setPhotos] = React.useState<PhotoRecordWithUrl[]>(initialPhotos);
  const [captionInput, setCaptionInput] = React.useState("");
  const [queue, setQueue] = React.useState<UploadQueueRow[]>([]);
  const [bannerError, setBannerError] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);

  const [selectionMode, setSelectionMode] = React.useState(false);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(
    () => new Set()
  );
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [downloadProgressText, setDownloadProgressText] = React.useState<
    string | null
  >(null);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const paths = photos.map((p) => p.storage_path);
    if (paths.length === 0) return;

    let active = true;

    async function syncUrls() {
      const res = await refreshSignedUrlsAction(tripId, paths);
      if (!active || !res.ok) return;
      setPhotos((prev) =>
        prev.map((photo) =>
          res.urls[photo.storage_path]
            ? { ...photo, signed_url: res.urls[photo.storage_path] }
            : photo
        )
      );
    }

    void syncUrls();
    const timer = window.setInterval(() => {
      void syncUrls();
    }, 45 * 60 * 1000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [tripId, photos.length]);

  React.useEffect(() => {
    if (lightboxIndex === null) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null || photos.length === 0 ? null : (prev + 1) % photos.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null || photos.length === 0
            ? null
            : (prev - 1 + photos.length) % photos.length
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, photos.length]);

  function toggleSelectionMode() {
    setSelectionMode((prev) => {
      const next = !prev;
      if (!next) {
        setSelectedIds(new Set());
        setDownloadProgressText(null);
      }
      return next;
    });
  }

  function togglePhotoSelection(photoId: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(photoId)) {
        next.delete(photoId);
      } else {
        next.add(photoId);
      }
      return next;
    });
  }

  function selectAllPhotos() {
    setSelectedIds(new Set(photos.map((p) => p.id)));
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  async function handleDownloadPhotos(targetPhotos: PhotoRecordWithUrl[]) {
    if (targetPhotos.length === 0 || isDownloading) return;

    setBannerError(null);
    setIsDownloading(true);
    setDownloadProgressText(`Preparing 0 of ${targetPhotos.length}...`);

    let itemsToDownload = targetPhotos.filter(
      (p): p is PhotoRecordWithUrl & { signed_url: string } =>
        Boolean(p.signed_url)
    );

    if (itemsToDownload.length < targetPhotos.length) {
      const refreshed = await refreshSignedUrlsAction(
        tripId,
        targetPhotos.map((p) => p.storage_path)
      );
      if (refreshed.ok) {
        setPhotos((prev) =>
          prev.map((photo) =>
            refreshed.urls[photo.storage_path]
              ? { ...photo, signed_url: refreshed.urls[photo.storage_path] }
              : photo
          )
        );
        itemsToDownload = targetPhotos
          .map((photo) => ({
            ...photo,
            signed_url: refreshed.urls[photo.storage_path] ?? photo.signed_url,
          }))
          .filter(
            (p): p is PhotoRecordWithUrl & { signed_url: string } =>
              Boolean(p.signed_url)
          );
      }
    }

    if (itemsToDownload.length === 0) {
      setIsDownloading(false);
      setDownloadProgressText(null);
      setBannerError(
        "Photo download links could not be loaded right now. Try refreshing the page."
      );
      return;
    }

    const { failedCount } = await downloadSelectedPhotos(
      itemsToDownload.map((photo, idx) => ({
        id: photo.id,
        url: photo.signed_url,
        filename: buildDownloadFilename(photo, idx),
      })),
      (done, total) => {
        setDownloadProgressText(`Downloading ${done} of ${total}...`);
      }
    );

    setIsDownloading(false);
    setDownloadProgressText(null);

    if (failedCount > 0) {
      setBannerError(
        `${failedCount} photo${failedCount === 1 ? "" : "s"} could not be downloaded automatically. Try refreshing the page and downloading again.`
      );
    }
  }

  function updateQueueRow(id: string, patch: Partial<UploadQueueRow>) {
    setQueue((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  }

  async function handleFilesSelected(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selectedFiles.length === 0) return;

    setBannerError(null);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !publishableKey) {
      setBannerError("Storage configuration is missing in this environment.");
      return;
    }

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setBannerError("Your session expired. Please refresh and sign in again.");
      return;
    }

    const batchRows: UploadQueueRow[] = selectedFiles.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      fileName: file.name,
      progress: 5,
      status: "preparing",
    }));

    setQueue((prev) => [...batchRows, ...prev]);

    const sharedCaption = captionInput.trim().replace(/\s+/g, " ");
    let uploadedAny = false;

    for (let i = 0; i < selectedFiles.length; i++) {
      const rawFile = selectedFiles[i];
      const row = batchRows[i];

      const rawError = validateRawImageFile(rawFile);
      if (rawError) {
        updateQueueRow(row.id, { status: "error", error: rawError });
        continue;
      }

      try {
        const prepared = await prepareAndCompressPhoto(rawFile);
        URL.revokeObjectURL(prepared.previewUrl);

        updateQueueRow(row.id, { status: "uploading", progress: 15 });

        const objectId = crypto.randomUUID();
        const objectPath = `${tripId}/${objectId}.${prepared.extension}`;

        const uploadResult = await uploadBlobWithProgress({
          supabaseUrl,
          publishableKey,
          accessToken: session.access_token,
          bucket: "trip-photos",
          objectPath,
          file: prepared.file,
          onProgress: (pct) => updateQueueRow(row.id, { progress: pct }),
        });

        if (!uploadResult.ok) {
          updateQueueRow(row.id, {
            status: "error",
            error: uploadResult.errorMessage ?? "Upload failed.",
          });
          continue;
        }

        updateQueueRow(row.id, { status: "saving", progress: 98 });

        const metaResult = await createPhotoMetadataAction({
          tripId,
          storagePath: objectPath,
          caption: sharedCaption || null,
        });

        if (!metaResult.ok || !metaResult.photo) {
          await supabase.storage.from("trip-photos").remove([objectPath]);
          updateQueueRow(row.id, {
            status: "error",
            error: metaResult.message ?? "Could not save photo metadata.",
          });
          continue;
        }

        uploadedAny = true;
        updateQueueRow(row.id, { status: "done", progress: 100 });
        setPhotos((prev) => [metaResult.photo!, ...prev]);
      } catch (err) {
        updateQueueRow(row.id, {
          status: "error",
          error:
            err instanceof Error
              ? err.message
              : "Could not process this image.",
        });
      }
    }

    if (uploadedAny && sharedCaption) {
      setCaptionInput("");
    }
  }

  async function handleDeletePhoto(photo: PhotoRecordWithUrl) {
    setBannerError(null);
    setDeletingId(photo.id);

    const result = await deleteTripPhotoAction(tripId, photo.id);
    setDeletingId(null);

    if (!result.ok) {
      setBannerError(result.message ?? "Couldn't delete this photo.");
      return;
    }

    setSelectedIds((prev) => {
      if (!prev.has(photo.id)) return prev;
      const next = new Set(prev);
      next.delete(photo.id);
      return next;
    });

    setPhotos((prev) => {
      const next = prev.filter((p) => p.id !== photo.id);
      if (lightboxIndex !== null) {
        if (next.length === 0) {
          setLightboxIndex(null);
        } else if (lightboxIndex >= next.length) {
          setLightboxIndex(next.length - 1);
        }
      }
      return next;
    });
  }

  const activePhoto =
    lightboxIndex !== null && photos[lightboxIndex]
      ? photos[lightboxIndex]
      : null;

  const selectedPhotos = photos.filter((p) => selectedIds.has(p.id));

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8 md:px-12 md:pb-32">
      {/* Scrapbook Uploader Panel */}
      <div className="surface-paper rounded-[3px] p-6 sm:p-8 md:p-9">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl flex-1">
            <p className="eyebrow-label text-[#C89460]">Add to the Scrapbook</p>
            <h2 className="mt-1.5 font-serif text-2xl text-[#142B35] sm:text-3xl">
              Share moments from {tripTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#43565E]">
              Photos are automatically compressed and kept private for{" "}
              {destination} travelers only.
            </p>

            <div className="mt-5">
              <label
                htmlFor="photoCaption"
                className="block text-xs font-medium text-[#142B35]"
              >
                Optional caption for this upload batch
              </label>
              <input
                id="photoCaption"
                type="text"
                maxLength={240}
                placeholder="e.g., Golden hour above the harbor..."
                value={captionInput}
                onChange={(e) => setCaptionInput(e.target.value)}
                className="mt-1.5 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#142B35] placeholder:text-[#6C7D84]/65 transition-colors focus:border-[#142B35] focus:outline-none"
              />
            </div>
          </div>

          <div className="shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFilesSelected}
              className="sr-only"
              aria-label="Choose photos to upload"
            />
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto"
            >
              <ImagePlus className="h-4 w-4 text-[#D8A878]" />
              <span>Select photos</span>
            </Button>
          </div>
        </div>

        {bannerError && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-[3px] border border-[#B84A39]/35 bg-[#B84A39]/10 p-3.5 text-xs text-[#7A271A]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-[#B84A39]" />
            <span>{bannerError}</span>
          </div>
        )}

        {queue.length > 0 && (
          <div className="mt-6 space-y-2.5 border-t border-[#142B35]/10 pt-5">
            {queue.map((row) => (
              <div
                key={row.id}
                className="rounded-[2px] border border-[#142B35]/10 bg-[#FAF8F4] px-4 py-3 text-xs"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate font-medium text-[#142B35]">
                    {row.fileName}
                  </span>
                  <span className="shrink-0 text-[#6C7D84]">
                    {row.status === "error"
                      ? row.error
                      : row.status === "done"
                        ? "Saved"
                        : `${row.progress}%`}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6E0D3]">
                  <div
                    style={{ width: `${row.progress}%` }}
                    className={`h-full transition-all duration-200 ${
                      row.status === "error"
                        ? "bg-[#B84A39]"
                        : "bg-[#7C9685]"
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Scrapbook Masonry Gallery or Warm Empty State */}
      {photos.length === 0 ? (
        <div className="surface-paper mt-12 rounded-[3px] px-6 py-20 text-center sm:px-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#142B35]/12 bg-[#F4F0E7]">
            <Camera className="h-5 w-5 text-[#C89460]" />
          </div>
          <p className="eyebrow-label mt-5 text-[#7C9685]">
            Empty Scrapbook
          </p>
          <h3 className="mt-2 font-serif text-2xl text-[#142B35] sm:text-3xl">
            Your first memory belongs right here.
          </h3>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#43565E]">
            Add pre-trip inspiration, train tickets, or favorite moments from{" "}
            {destination}—every frame stays with your group after the trip
            begins.
          </p>
          <div className="mt-7">
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" />
              <span>Upload photos</span>
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={toggleSelectionMode}
                className={`inline-flex items-center gap-1.5 rounded-[3px] border px-3.5 py-2 text-xs font-medium transition-colors ${
                  selectionMode
                    ? "border-[#142B35] bg-[#142B35] text-[#F4F0E7]"
                    : "border-[#142B35]/20 bg-[#FAF8F4] text-[#142B35] hover:border-[#142B35]"
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                <span>{selectionMode ? "Done selecting" : "Select photos"}</span>
              </button>

              {selectionMode && (
                <>
                  <button
                    type="button"
                    onClick={selectAllPhotos}
                    className="rounded-[3px] border border-[#142B35]/15 bg-[#FAF8F4] px-3 py-2 text-xs text-[#43565E] hover:text-[#142B35]"
                  >
                    Select all ({photos.length})
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={selectedIds.size === 0}
                    className="rounded-[3px] border border-[#142B35]/15 bg-[#FAF8F4] px-3 py-2 text-xs text-[#43565E] hover:text-[#142B35] disabled:opacity-45"
                  >
                    Clear
                  </button>
                </>
              )}
            </div>

            {selectionMode && (
              <div className="flex items-center gap-3">
                {downloadProgressText && (
                  <span className="text-xs text-[#43565E]">
                    {downloadProgressText}
                  </span>
                )}
                <button
                  type="button"
                  disabled={selectedPhotos.length === 0 || isDownloading}
                  onClick={() => handleDownloadPhotos(selectedPhotos)}
                  className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#142B35] px-4 py-2 text-xs font-medium text-[#F4F0E7] transition-colors hover:bg-[#1E3D4B] disabled:opacity-45"
                >
                  {isDownloading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D8A878]" />
                  ) : (
                    <Download className="h-3.5 w-3.5 text-[#D8A878]" />
                  )}
                  <span>
                    Download {selectedPhotos.length > 0 ? `(${selectedPhotos.length})` : ""}
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 columns-1 gap-7 space-y-7 sm:columns-2 lg:columns-3">
            {photos.map((photo, index) => {
              const canDelete =
                photo.uploaded_by_member_id === currentMemberId ||
                isTripCreator;
              const isDeleting = deletingId === photo.id;
              const isSelected = selectedIds.has(photo.id);

              return (
                <motion.article
                  key={photo.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.38,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`surface-elevated group break-inside-avoid overflow-hidden rounded-[3px] p-3.5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                    selectionMode && isSelected
                      ? "ring-2 ring-[#142B35]"
                      : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (selectionMode) {
                        togglePhotoSelection(photo.id);
                      } else {
                        setLightboxIndex(index);
                      }
                    }}
                    className="relative block w-full overflow-hidden rounded-[2px] bg-[#E6E0D3] text-left focus:outline-none focus:ring-2 focus:ring-[#D8A878]"
                  >
                    {photo.signed_url ? (
                      <>
                        <img
                          src={photo.signed_url}
                          alt={photo.caption || `Photo from ${destination}`}
                          loading="lazy"
                          className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1D24]/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      </>
                    ) : (
                      <div className="flex aspect-[4/3] w-full items-center justify-center text-xs text-[#6C7D84]">
                        Private image unavailable
                      </div>
                    )}

                    {selectionMode && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                          isSelected
                            ? "border-[#142B35] bg-[#142B35] text-[#F4F0E7]"
                            : "border-[#F4F0E7] bg-[#0D1D24]/55 text-transparent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </button>

                  <div className="px-1 pt-3.5 pb-1">
                    {photo.caption && (
                      <p className="font-serif text-lg leading-snug text-[#142B35]">
                        {photo.caption}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-[#6C7D84]">
                      <div className="min-w-0">
                        <span className="font-medium text-[#43565E]">
                          {photo.uploader_name}
                        </span>
                        {formatPhotoDate(photo.created_at) && (
                          <span> · {formatPhotoDate(photo.created_at)}</span>
                        )}
                      </div>

                      {canDelete && (
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDeletePhoto(photo)}
                          aria-label="Delete photo"
                          className="inline-flex items-center gap-1 rounded-[2px] px-2 py-1 text-xs text-[#6C7D84] transition-colors hover:bg-[#B84A39]/10 hover:text-[#B84A39] disabled:opacity-50"
                        >
                          {isDeleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </>
      )}

      {/* Full-Screen Lightbox */}
      <AnimatePresence>
        {activePhoto && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen photo viewer"
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0D1D24]/95 p-4 text-[#F4F0E7] sm:p-8"
          >
            <div className="flex items-center justify-between">
              <span className="eyebrow-label text-xs text-[#F4F0E7]/75">
                {lightboxIndex + 1} / {photos.length} · {destination}
              </span>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="glass-pill inline-flex h-10 w-10 items-center justify-center rounded-full text-[#F4F0E7] hover:border-[#D8A878]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative my-auto flex max-h-[75vh] flex-1 items-center justify-center py-4">
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + photos.length) % photos.length
                    )
                  }
                  aria-label="Previous photo"
                  className="glass-pill absolute left-1 z-10 flex h-10 w-10 items-center justify-center rounded-full text-[#F4F0E7] hover:border-[#D8A878] sm:left-4"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              {activePhoto.signed_url && (
                <img
                  src={activePhoto.signed_url}
                  alt={activePhoto.caption || destination}
                  className="max-h-[72vh] max-w-full rounded-[2px] object-contain shadow-2xl"
                />
              )}

              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % photos.length)
                  }
                  aria-label="Next photo"
                  className="glass-pill absolute right-1 z-10 flex h-10 w-10 items-center justify-center rounded-full text-[#F4F0E7] hover:border-[#D8A878] sm:right-4"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-4 border-t border-[#F4F0E7]/15 pt-4 text-xs">
              <div>
                {activePhoto.caption && (
                  <p className="font-serif text-lg text-[#F4F0E7]">
                    {activePhoto.caption}
                  </p>
                )}
                <p className="mt-1 text-[#F4F0E7]/70">
                  Uploaded by {activePhoto.uploader_name}
                  {formatPhotoDate(activePhoto.created_at)
                    ? ` on ${formatPhotoDate(activePhoto.created_at)}`
                    : ""}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => handleDownloadPhotos([activePhoto])}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#F4F0E7]/20 px-3 py-2 text-xs text-[#F4F0E7]/90 hover:border-[#D8A878]"
                >
                  {isDownloading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D8A878]" />
                  ) : (
                    <Download className="h-3.5 w-3.5 text-[#D8A878]" />
                  )}
                  <span>Download</span>
                </button>

                {(activePhoto.uploaded_by_member_id === currentMemberId ||
                  isTripCreator) && (
                  <button
                    type="button"
                    onClick={() => handleDeletePhoto(activePhoto)}
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#F4F0E7]/20 px-3 py-2 text-xs text-[#F4F0E7]/85 hover:border-[#B84A39] hover:text-[#F4F0E7]"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[#D8A878]" />
                    <span>Delete photo</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}