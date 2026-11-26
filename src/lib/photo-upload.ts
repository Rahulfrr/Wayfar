export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export const MAX_RAW_FILE_BYTES = 20 * 1024 * 1024; // 20 MB raw before compression
export const MAX_COMPRESSED_FILE_BYTES = 6 * 1024 * 1024; // 6 MB post-compression

export interface PreparedPhotoFile {
  file: File;
  extension: "jpg" | "png" | "webp";
  previewUrl: string;
}

export function validateRawImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return `"${file.name}" must be a JPEG, PNG, or WebP image.`;
  }
  if (file.size <= 0) {
    return `"${file.name}" is empty.`;
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    return `"${file.name}" exceeds the 20 MB source limit.`;
  }
  return null;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image."));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

export async function prepareAndCompressPhoto(
  file: File,
  maxDimension = 1920
): Promise<PreparedPhotoFile> {
  const validationError = validateRawImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(objectUrl);
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;

    if (!naturalWidth || !naturalHeight) {
      throw new Error(`"${file.name}" has invalid image dimensions.`);
    }

    const scale = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight));
    const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Unable to initialize image compressor.");
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const normalizedType = file.type.toLowerCase();
    const outputMime =
      normalizedType === "image/png" && scale === 1 && file.size <= 1_500_000
        ? "image/png"
        : normalizedType === "image/webp"
          ? "image/webp"
          : "image/jpeg";

    const outputExt: "jpg" | "png" | "webp" =
      outputMime === "image/png"
        ? "png"
        : outputMime === "image/webp"
          ? "webp"
          : "jpg";

    const quality = outputMime === "image/png" ? 1 : 0.84;
    const blob = await canvasToBlob(canvas, outputMime, quality);

    if (!blob) {
      throw new Error(`Failed to compress "${file.name}".`);
    }

    const finalBlob =
      scale === 1 && file.size < blob.size && normalizedType === outputMime
        ? file
        : blob;

    if (finalBlob.size > MAX_COMPRESSED_FILE_BYTES) {
      throw new Error(
        `"${file.name}" is still larger than 6 MB after compression.`
      );
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "memory";
    const compressedFile = new File([finalBlob], `${baseName}.${outputExt}`, {
      type: outputMime,
      lastModified: Date.now(),
    });

    const previewUrl = URL.createObjectURL(compressedFile);

    return {
      file: compressedFile,
      extension: outputExt,
      previewUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}