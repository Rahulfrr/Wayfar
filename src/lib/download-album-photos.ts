export interface DownloadablePhoto {
  id: string;
  url: string;
  filename?: string;
}

function inferFilename(photo: DownloadablePhoto, index: number): string {
  if (photo.filename && photo.filename.trim()) {
    return photo.filename.trim();
  }
  try {
    const pathname = new URL(photo.url).pathname;
    const lastSegment = pathname.split("/").pop();
    if (lastSegment && lastSegment.includes(".")) {
      return lastSegment;
    }
  } catch {
    // Fall back to a numbered filename if URL parsing fails
  }
  return `wayfar-photo-${index + 1}.jpg`;
}

export async function downloadSelectedPhotos(
  photos: DownloadablePhoto[],
  onProgress?: (completed: number, total: number) => void
): Promise<{ failedCount: number }> {
  let failedCount = 0;

  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    try {
      const response = await fetch(photo.url, { mode: "cors" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = inferFilename(photo, i);
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch {
      failedCount += 1;
    }

    onProgress?.(i + 1, photos.length);

    if (i < photos.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  return { failedCount };
}