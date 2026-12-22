import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const isDevelopment = process.env.NODE_ENV === "development";

export const getFont = async () => {
  const fontUrl = new URL("@/assets/fonts/Geist-Medium.ttf", import.meta.url);
  const response = await fetch(fontUrl);
  const font = await response.arrayBuffer();
  return font;
};

/**
 * Validates that a URL uses an allowed web scheme (http/https, or relative path).
 * Returns "#" when a dangerous or unparseable scheme (e.g. javascript:, data:) is given.
 */
export function sanitizeUrl(
  url: string | undefined | null,
  { allowRelative = false, allowMailto = false } = {},
): string {
  if (!url || typeof url !== "string") return "#";
  const trimmed = url.trim();
  if (!trimmed || /[\x00-\x1F\x7F]/.test(trimmed)) return "#";

  if (
    allowRelative &&
    ((trimmed.startsWith("/") &&
      !trimmed.startsWith("//") &&
      !trimmed.startsWith("/\\")) ||
      trimmed.startsWith("#"))
  ) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return trimmed;
    }
    if (allowMailto && parsed.protocol === "mailto:") {
      return trimmed;
    }
  } catch {
    return "#";
  }

  return "#";
}
