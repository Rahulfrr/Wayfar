const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB raw image
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB video clip
const MAX_DIMENSION = 1920;
const JPEG_QUALITY = 0.84;

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

export function isVideoMimeType(mimeType: string): boolean {
  return ALLOWED_VIDEO_TYPES.has(mimeType.toLowerCase());
}

export function isVideoStoragePath(storagePath: string): boolean {
  return /\.(mp4|webm|mov)$/i.test(storagePath);
}

export function validateRawImageFile(file: File): string | null {
  const mime = file.type.toLowerCase();

  if (ALLOWED_IMAGE_TYPES.has(mime)) {
    if (file.size > MAX_IMAGE_BYTES) {
      return `${file.name} exceeds the 15 MB image limit.`;
    }
    return null;
  }

  if (ALLOWED_VIDEO_TYPES.has(mime)) {
    if (file.size > MAX_VIDEO_BYTES) {
      return `${file.name} exceeds the 50 MB video limit.`;
    }
    return null;
  }

  return `${file.name} must be a JPG, PNG, WebP image or MP4, WebM, MOV video.`;
}

function getVideoExtension(file: File): string {
  const mime = file.type.toLowerCase();
  if (mime === "video/webm") return "webm";
  if (mime === "video/quicktime") return "mov";
  return "mp4";
}

export async function prepareAndCompressPhoto(file: File): Promise<{
  file: File;
  extension: string;
  previewUrl: string;
  isVideo: boolean;
}> {
  if (isVideoMimeType(file.type)) {
    return {
      file,
      extension: getVideoExtension(file),
      previewUrl: URL.createObjectURL(file),
      isVideo: true,
    };
  }

  const bitmapUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image."));
      el.src = bitmapUrl;
    });

    let { width, height } = img;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      if (width >= height) {
        height = Math.round((height * MAX_DIMENSION) / width);
        width = MAX_DIMENSION;
      } else {
        width = Math.round((width * MAX_DIMENSION) / height);
        height = MAX_DIMENSION;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context unavailable.");
    }

    ctx.drawImage(img, 0, 0, width, height);

    const outputType =
      file.type === "image/png" ? "image/png" : "image/jpeg";
    const extension = outputType === "image/png" ? "png" : "jpg";

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("Could not compress image."));
        },
        outputType,
        JPEG_QUALITY
      );
    });

    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
    const compressedFile = new File([blob], `${baseName}.${extension}`, {
      type: outputType,
    });

    return {
      file: compressedFile,
      extension,
      previewUrl: URL.createObjectURL(compressedFile),
      isVideo: false,
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}