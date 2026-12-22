const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_DIMENSION = 1600;

export const formatBytes = (bytes) => {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

/**
 * Validates and optimizes an uploaded user photograph client-side before sending
 * to the AI virtual try-on backend. Resizes excessively large photos to max 1600px
 * while preserving natural aspect ratio, face clarity, and garment detail.
 */
export async function optimizePersonPhoto(file, maxMb = 10) {
  if (!file) throw new Error("Please choose a photograph.");
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Unsupported format. Upload a JPEG, PNG, or WebP photograph.");
  }
  if (file.size > maxMb * 1024 * 1024) {
    throw new Error(`Photograph exceeds the ${maxMb} MB limit.`);
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read image dimensions."));
      el.src = bitmapUrl;
    });

    const { naturalWidth: origW, naturalHeight: origH } = img;
    if (origW < 300 || origH < 300) {
      throw new Error("Please upload a higher-resolution photo (at least 300×300 px) for realistic AI fitting.");
    }

    const scale = Math.min(1, MAX_DIMENSION / Math.max(origW, origH));
    const targetW = Math.round(origW * scale);
    const targetH = Math.round(origH * scale);

    // If photo is already compact and within dimensions, return untouched
    if (scale === 1 && file.size <= 2.2 * 1024 * 1024) {
      return {
        file,
        previewUrl: bitmapUrl,
        width: origW,
        height: origH,
        originalSize: file.size,
        optimizedSize: file.size,
        keepUrl: true,
      };
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outType = file.type === "image/png" && file.size < 3.5 * 1024 * 1024 ? "image/png" : "image/jpeg";
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, outType, 0.9));
    if (!blob) {
      return {
        file,
        previewUrl: bitmapUrl,
        width: origW,
        height: origH,
        originalSize: file.size,
        optimizedSize: file.size,
        keepUrl: true,
      };
    }

    const ext = outType === "image/png" ? "png" : "jpg";
    const optimizedFile = new File([blob], `tryon-person.${ext}`, { type: outType });
    const previewUrl = URL.createObjectURL(optimizedFile);
    URL.revokeObjectURL(bitmapUrl);

    return {
      file: optimizedFile,
      previewUrl,
      width: targetW,
      height: targetH,
      originalSize: file.size,
      optimizedSize: optimizedFile.size,
    };
  } catch (err) {
    URL.revokeObjectURL(bitmapUrl);
    throw err;
  }
}
