export type Locale = "en" | "tr";

export const LOCALE_COOKIE_NAME = "efek_lang";

export function normalizeLocale(value: string | null | undefined): Locale | null {
  if (!value) return null;
  const lower = value.trim().toLowerCase();
  if (lower === "tr" || lower.startsWith("tr-")) return "tr";
  if (lower === "en" || lower.startsWith("en-")) return "en";
  return null;
}

export function detectLocaleFromHeaders({
  cookieLocale,
  vercelCountry,
  acceptLanguage,
}: {
  cookieLocale?: string | null;
  vercelCountry?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  const manual = normalizeLocale(cookieLocale);
  if (manual) return manual;

  if (vercelCountry) {
    return vercelCountry.trim().toUpperCase() === "TR" ? "tr" : "en";
  }

  // Fallback for local development where x-vercel-ip-country is absent
  if (acceptLanguage) {
    const primary = acceptLanguage.split(",")[0]?.split(";")[0]?.trim();
    if (normalizeLocale(primary) === "tr") {
      return "tr";
    }
  }

  return "en";
}
