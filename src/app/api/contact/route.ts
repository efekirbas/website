import { sendEmail } from "@/lib/emailService";
import { NextResponse } from "next/server";
import { z } from "zod";
import { kv } from "@vercel/kv";
import { createHash } from "crypto";
import { getServerLocale } from "@/lib/i18n/server";
import type { Locale } from "@/lib/i18n/config";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  email: z
    .string()
    .trim()
    .email("Invalid email address")
    .max(100, "Email must be at most 100 characters"),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters")
    .max(200, "Subject must be at most 200 characters"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(5000, "Message must be at most 5000 characters"),
  website: z.string().max(200).optional().default(""),
  startedAt: z.number().int().finite(),
});

const MIN_FILL_TIME_MS = 2500;
const MAX_FILL_AGE_MS = 24 * 60 * 60 * 1000;
const MAX_URLS_IN_MESSAGE = 3;
const DEDUPE_WINDOW_SECONDS = 600;

const ipRateLimitMap = new Map<string, { count: number; resetAt: number }>();
const recentMessageHashes = new Map<string, number>();

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const IP_PATTERN = /^[a-fA-F0-9:.]{3,45}$/;
const URL_PATTERN = /https?:\/\/\S+|www\.\S+/gi;
const REPEATED_CHAR_PATTERN = /([^\s\-=_*#`])\1{9,}/u;

function validateMessageQuality(
  subject: string,
  message: string,
  locale: Locale,
): string | null {
  const isTr = locale === "tr";
  const subjectAlnum = subject.match(/[\p{L}\p{N}]/gu) ?? [];
  if (subjectAlnum.length < 2 || REPEATED_CHAR_PATTERN.test(subject)) {
    return isTr
      ? "Lütfen geçerli bir konu girin."
      : "Please enter a valid subject.";
  }

  const urls = message.match(URL_PATTERN) ?? [];
  if (urls.length > MAX_URLS_IN_MESSAGE) {
    return isTr
      ? "Mesajınızda çok fazla bağlantı var."
      : "Too many links in your message.";
  }

  if (REPEATED_CHAR_PATTERN.test(message)) {
    return isTr
      ? "Lütfen anlamlı bir mesaj yazın."
      : "Please enter a meaningful message.";
  }

  const textWithoutUrls = message.replace(URL_PATTERN, " ").trim();
  const words = textWithoutUrls
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word));
  if (words.length < 2) {
    return isTr
      ? "Lütfen en az 2 kelimelik anlamlı bir mesaj yazın."
      : "Please write a brief, meaningful message (at least 2 words).";
  }

  const distinctChars = new Set(
    (textWithoutUrls.toLowerCase().match(/[\p{L}\p{N}]/gu) ?? []),
  );
  if (distinctChars.size < 4) {
    return isTr
      ? "Lütfen anlamlı bir mesaj yazın."
      : "Please enter a meaningful message.";
  }

  return null;
}

const MAX_BODY_BYTES = 32768;

async function readBoundedText(
  request: Request,
  maxBytes: number,
): Promise<{ text: string; tooLarge: boolean }> {
  if (!request.body) {
    return { text: "", tooLarge: false };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return { text: "", tooLarge: true };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return {
    text: new TextDecoder("utf-8", { fatal: false }).decode(merged),
    tooLarge: false,
  };
}

async function isDuplicateMessage(
  email: string,
  subject: string,
  message: string,
): Promise<boolean> {
  const hash = createHash("sha256")
    .update(
      `${email.toLowerCase().trim()}\0${subject.toLowerCase().trim()}\0${message.toLowerCase().trim()}`,
    )
    .digest("hex");
  const key = `dedupe:contact:${hash}`;

  const hasKv = Boolean(
    process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN,
  );
  if (hasKv) {
    try {
      // Atomic SET NX EX prevents concurrent identical requests from bypassing dedupe
      const acquired = await kv.set(key, 1, {
        nx: true,
        ex: DEDUPE_WINDOW_SECONDS,
      });
      return acquired === null;
    } catch {
      // Fallback to in-memory
    }
  }

  const now = Date.now();
  if (recentMessageHashes.size > 1000) {
    recentMessageHashes.forEach((expiresAt, k) => {
      if (now > expiresAt) recentMessageHashes.delete(k);
    });
  }

  const expiresAt = recentMessageHashes.get(key);
  if (expiresAt && now <= expiresAt) {
    return true;
  }
  recentMessageHashes.set(key, now + DEDUPE_WINDOW_SECONDS * 1000);
  return false;
}

function extractTrustedClientIp(request: Request): string {
  const candidates = [
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0],
    request.headers.get("x-real-ip"),
    // Use the rightmost entry in X-Forwarded-For appended by the trusted edge proxy
    request.headers.get("x-forwarded-for")?.split(",").at(-1),
  ];

  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (trimmed && IP_PATTERN.test(trimmed)) {
      return trimmed;
    }
  }

  return "unknown";
}

function isAllowedOrigin(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return process.env.NODE_ENV !== "production";
  }

  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    const allowedHosts = new Set<string>(["efek.me", "www.efek.me"]);

    if (process.env.VERCEL_URL) {
      allowedHosts.add(process.env.VERCEL_URL.trim().toLowerCase());
    }
    if (process.env.VERCEL_BRANCH_URL) {
      allowedHosts.add(process.env.VERCEL_BRANCH_URL.trim().toLowerCase());
    }
    if (process.env.NODE_ENV !== "production") {
      allowedHosts.add("localhost");
      allowedHosts.add("127.0.0.1");
    }

    return (
      (parsed.protocol === "https:" ||
        (process.env.NODE_ENV !== "production" && parsed.protocol === "http:")) &&
      allowedHosts.has(host)
    );
  } catch {
    return false;
  }
}

async function isRateLimitedBucket(
  bucketKey: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const hasKv = Boolean(
    process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN,
  );
  if (hasKv) {
    try {
      const count = await kv.incr(bucketKey);
      if (count === 1) {
        await kv.expire(bucketKey, windowSeconds);
      } else if (count > limit) {
        // Repair keys missing a TTL if a prior expire() call failed
        const ttl = await kv.ttl(bucketKey);
        if (ttl === -1) {
          await kv.expire(bucketKey, windowSeconds);
        }
      }
      return count > limit;
    } catch {
      // Fallback to in-memory
    }
  }

  const now = Date.now();
  if (ipRateLimitMap.size > 1000) {
    ipRateLimitMap.forEach((value, key) => {
      if (now > value.resetAt) {
        ipRateLimitMap.delete(key);
      }
    });
  }

  const windowMs = windowSeconds * 1000;
  const record = ipRateLimitMap.get(bucketKey);
  if (!record || now > record.resetAt) {
    ipRateLimitMap.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (record.count >= limit) {
    return true;
  }
  record.count += 1;
  return false;
}

async function checkRateLimit(ip: string): Promise<boolean> {
  const [ipLimited, globalLimited] = await Promise.all([
    isRateLimitedBucket(`ratelimit:contact:ip:${ip}`, 5, 600),
    isRateLimitedBucket("ratelimit:contact:global", 25, 3600),
  ]);
  return ipLimited || globalLimited;
}

export async function POST(request: Request) {
  const locale = await getServerLocale();
  const isTr = locale === "tr";

  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403, headers: NO_STORE_HEADERS },
      );
    }

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return NextResponse.json(
        { error: "Unsupported Media Type" },
        { status: 415, headers: NO_STORE_HEADERS },
      );
    }

    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const parsedLength = Number(contentLengthHeader);
      if (!Number.isFinite(parsedLength) || parsedLength < 0) {
        return NextResponse.json(
          { error: "Bad Request" },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
      if (parsedLength > MAX_BODY_BYTES) {
        return NextResponse.json(
          {
            error: isTr
              ? "İstek boyutu çok büyük."
              : "Payload too large",
          },
          { status: 413, headers: NO_STORE_HEADERS },
        );
      }
    }

    const clientIp = extractTrustedClientIp(request);

    if (await checkRateLimit(clientIp)) {
      return NextResponse.json(
        {
          error: isTr
            ? "Çok fazla istek gönderdiniz. Lütfen daha sonra tekrar deneyin."
            : "Too many requests. Please try again later.",
        },
        { status: 429, headers: NO_STORE_HEADERS },
      );
    }

    const { text: rawBody, tooLarge } = await readBoundedText(
      request,
      MAX_BODY_BYTES,
    );
    if (tooLarge) {
      return NextResponse.json(
        {
          error: isTr
            ? "İstek boyutu çok büyük."
            : "Payload too large",
        },
        { status: 413, headers: NO_STORE_HEADERS },
      );
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const validationResult = contactSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: isTr
            ? "Lütfen form alanlarını kontrol edin."
            : "Validation failed",
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const { website, startedAt, ...formData } = validationResult.data;

    // Honeypot triggered by bot: silently succeed without dispatching email
    if (website.trim().length > 0) {
      return NextResponse.json(
        { message: "Message sent successfully" },
        { headers: NO_STORE_HEADERS },
      );
    }

    const elapsedMs = Date.now() - startedAt;
    if (elapsedMs < MIN_FILL_TIME_MS || elapsedMs > MAX_FILL_AGE_MS) {
      return NextResponse.json(
        {
          error: isTr
            ? "Gönderim reddedildi. Lütfen kısa bir süre bekleyip tekrar deneyin."
            : "Submission rejected. Please wait a moment and try again.",
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const qualityError = validateMessageQuality(
      formData.subject,
      formData.message,
      locale,
    );
    if (qualityError) {
      return NextResponse.json(
        { error: qualityError },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    if (
      await isDuplicateMessage(
        formData.email,
        formData.subject,
        formData.message,
      )
    ) {
      return NextResponse.json(
        {
          error: isTr
            ? "Bu mesajı yakın zamanda zaten gönderdiniz."
            : "This message was already sent recently.",
        },
        { status: 409, headers: NO_STORE_HEADERS },
      );
    }

    const emailResult = await sendEmail(formData);

    if (!emailResult.success) {
      return NextResponse.json(
        {
          error: isTr
            ? "E-posta gönderilemedi. Lütfen tekrar deneyin."
            : "Failed to send email",
        },
        { status: 500, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { message: "Message sent successfully" },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error(
      "Contact route error:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      {
        error: isTr
          ? "Sunucu hatası oluştu. Lütfen tekrar deneyin."
          : "Internal server error",
      },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
