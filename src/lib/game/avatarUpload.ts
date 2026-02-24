const MAX_SIZE = 400;
const MAX_BYTES = 280 * 1024;
const JPEG_QUALITY = 0.82;

/**
 * Читает файл изображения, сжимает до MAX_SIZE и возвращает data URL.
 * Ограничивает размер для хранения в localStorage.
 */
export function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;
        if (w > MAX_SIZE || h > MAX_SIZE) {
          if (w > h) {
            h = (h * MAX_SIZE) / w;
            w = MAX_SIZE;
          } else {
            w = (w * MAX_SIZE) / h;
            h = MAX_SIZE;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        let result = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
        if (result.length > MAX_BYTES) {
          result = canvas.toDataURL("image/jpeg", 0.6);
        }
        resolve(result);
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp";
