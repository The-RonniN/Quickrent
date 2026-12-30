const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SOURCE_BYTES = 8 * 1024 * 1024; // 8 MB source cap

function validateImageFile(file) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(`${file.name}: Only JPG, PNG, or WebP images are allowed.`);
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error(`${file.name}: File must be 8 MB or smaller.`);
  }
}

function renderToCanvas(file, maxWidth) {
  return new Promise((resolve, reject) => {
    validateImageFile(file);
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
        resolve(canvas);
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

/**
 * Validates and compresses an uploaded image file to a lightweight JPEG Data URL
 * for local preview mode.
 */
export async function compressImageFile(file, options = {}) {
  const { maxWidth = 1000, quality = 0.78 } = options;
  const canvas = await renderToCanvas(file, maxWidth);
  return canvas.toDataURL("image/jpeg", quality);
}

/**
 * Compresses an uploaded image to a lightweight WebP Blob (falls back to JPEG)
 * for direct upload to Supabase Storage `item-images` bucket.
 */
export async function compressImageToBlob(file, options = {}) {
  const { maxWidth = 1000, quality = 0.78 } = options;
  const canvas = await renderToCanvas(file, maxWidth);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`${file.name}: Failed to compress image.`));
          return;
        }
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        resolve({ blob, contentType: blob.type, ext });
      },
      "image/webp",
      quality
    );
  });
}
