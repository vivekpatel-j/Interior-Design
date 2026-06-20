export interface ImageValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  width?: number;
  height?: number;
  sizeKB?: number;
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
}

const MIN_WIDTH = 800;
const MIN_HEIGHT = 600;
const MIN_SIZE_KB = 30;
const MAX_SIZE_MB = 20;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

export function validateFloorPlanImage(
  file: File,
): Promise<ImageValidationResult> {
  return new Promise((resolve) => {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Type check
    const isAllowed = ALLOWED_TYPES.includes(
      file.type as (typeof ALLOWED_TYPES)[number],
    );
    if (!isAllowed) {
      errors.push(
        `"${file.type || file.name.split(".").pop()}" is not supported. Upload a JPG, PNG, or WebP image.`,
      );
      resolve({ valid: false, errors, warnings });
      return;
    }

    const mimeType = (file.type === "image/jpg" ? "image/jpeg" : file.type) as
      | "image/jpeg"
      | "image/png"
      | "image/webp";

    // File size checks
    const sizeKB = file.size / 1024;
    const sizeMB = sizeKB / 1024;

    if (sizeMB > MAX_SIZE_MB) {
      errors.push(
        `File too large (${sizeMB.toFixed(1)} MB). Maximum is ${MAX_SIZE_MB} MB.`,
      );
    }
    if (sizeKB < MIN_SIZE_KB) {
      errors.push(
        `File too small (${sizeKB.toFixed(0)} KB). A valid floor plan should be at least ${MIN_SIZE_KB} KB.`,
      );
    }

    // Dimension check via Image element
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const { width, height } = img;
      URL.revokeObjectURL(url);

      if (width < MIN_WIDTH || height < MIN_HEIGHT) {
        errors.push(
          `Resolution too low (${width}×${height}px). Minimum is ${MIN_WIDTH}×${MIN_HEIGHT}px for accurate AI analysis.`,
        );
      } else if (width < 1200 || height < 900) {
        warnings.push(
          `Resolution (${width}×${height}px) will work but higher resolution gives more accurate AI results.`,
        );
      }

      resolve({
        valid: errors.length === 0,
        errors,
        warnings,
        width,
        height,
        sizeKB: Math.round(sizeKB),
        mimeType,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      errors.push("Could not read image. The file may be corrupted.");
      resolve({ valid: false, errors, warnings });
    };

    img.src = url;
  });
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1]); // strip "data:image/...;base64,"
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}
