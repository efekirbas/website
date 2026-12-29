import { cookies, headers } from "next/headers";
import {
  detectLocaleFromHeaders,
  LOCALE_COOKIE_NAME,
  type Locale,
} from "@/lib/i18n/config";

export async function getServerLocale(): Promise<Locale> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);

  return detectLocaleFromHeaders({
    cookieLocale: cookieStore.get(LOCALE_COOKIE_NAME)?.value,
    vercelCountry: headerStore.get("x-vercel-ip-country"),
    acceptLanguage: headerStore.get("accept-language"),
  });
}
