export const ALLOWED_TRAVEL_PHOTO_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_TRAVEL_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateTravelPhotoFile(file: File): string | null {
  if (
    !ALLOWED_TRAVEL_PHOTO_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_TRAVEL_PHOTO_MIME_TYPES)[number]
    )
  ) {
    return `"${file.name}" is not a supported image format. Use JPEG, PNG, or WebP.`;
  }

  if (file.size <= 0) {
    return `"${file.name}" appears to be empty.`;
  }

  if (file.size > MAX_TRAVEL_PHOTO_BYTES) {
    return `"${file.name}" exceeds the 10 MB file size limit.`;
  }

  return null;
}

async function readSliceBuffer(slice: Blob): Promise<ArrayBuffer | null> {
  if (typeof slice.arrayBuffer === "function") {
    return slice.arrayBuffer();
  }
  if (typeof FileReader !== "undefined") {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result instanceof ArrayBuffer ? reader.result : null);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(slice);
    });
  }
  return null;
}

/**
 * Inspects file magic bytes (when supported by the runtime) so renamed
 * non-image files cannot bypass MIME checks.
 */
export async function verifyImageMagicBytes(file: File): Promise<boolean> {
  if (typeof file.slice !== "function") return true;
  const headerSlice = file.slice(0, 12);
  const buffer = await readSliceBuffer(headerSlice);
  if (!buffer) return true;
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 4) return false;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return true;
  }

  // PNG: 89 50 4E 47
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return true;
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }

  return false;
}

