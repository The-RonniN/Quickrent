const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SOURCE_BYTES = 8 * 1024 * 1024; // 8 MB source cap

/**
 * Validates and compresses an uploaded image file to a lightweight JPEG Data URL
 * using an offscreen canvas. When Supabase Storage is connected, this same helper
 * can return a Blob/File for direct bucket upload.
 */
export function compressImageFile(file, options = {}) {
  const { maxWidth = 1000, quality = 0.78 } = options;

  return new Promise((resolve, reject) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      reject(new Error(`${file.name}: Only JPG, PNG, or WebP images are allowed.`));
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      reject(new Error(`${file.name}: File must be 8 MB or smaller.`));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error("Canvas compression is unavailable in this browser.");
        }

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`${file.name}: Could not read image file.`));
    };

    img.src = objectUrl;
  });
}
