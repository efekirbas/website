import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createHash, timingSafeEqual } from "crypto";
import { kv } from "@vercel/kv";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const IP_PATTERN = /^[a-fA-F0-9:.]{3,45}$/;
const MAX_BODY_BYTES = 4096;
const LOCKOUT_WINDOW_SECONDS = 15 * 60;
const MAX_FAILED_ATTEMPTS_PER_IP = 10;
const MAX_FAILED_ATTEMPTS_GLOBAL = 50;

const failedAttempts = new Map<string, { count: number; resetAt: number }>();

const ALLOWED_EXACT_PATHS = new Set([
  "/",
  "/blog",
  "/repositories",
  "/cve-graph",
  "/sitemap.xml",
  "/rss.xml",
  "/robots.txt",
]);

function constantTimeSecretEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }
  // Hash to fixed 32-byte digests so comparison never leaks secret length
  const digestA = createHash("sha256").update(a, "utf8").digest();
  const digestB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(digestA, digestB);
}

function isAllowedRevalidatePath(path: string): boolean {
  if (!path || path.length > 200) return false;
  if (ALLOWED_EXACT_PATHS.has(path)) return true;
  return /^\/blog\/[a-zA-Z0-9_-]{1,120}$/.test(path);
}

function getClientIp(request: NextRequest): string {
  const candidates = [
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0],
    request.headers.get("x-real-ip"),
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

function hasKvConfig(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

async function isBucketExceeded(key: string, limit: number): Promise<boolean> {
  if (hasKvConfig()) {
    try {
      const count = await kv.get<number>(key);
      return typeof count === "number" && count >= limit;
    } catch {
      // Fallback to in-memory
    }
  }

  const now = Date.now();
  const entry = failedAttempts.get(key);
  return Boolean(entry && now <= entry.resetAt && entry.count >= limit);
}

async function incrementFailureBucket(key: string): Promise<void> {
  if (hasKvConfig()) {
    try {
      const count = await kv.incr(key);
      if (count === 1) {
        await kv.expire(key, LOCKOUT_WINDOW_SECONDS);
      } else {
        const ttl = await kv.ttl(key);
        if (ttl === -1) {
          await kv.expire(key, LOCKOUT_WINDOW_SECONDS);
        }
      }
      return;
    } catch {
      // Fallback to in-memory
    }
  }

  const now = Date.now();
  if (failedAttempts.size > 500) {
    failedAttempts.forEach((v, k) => {
      if (now > v.resetAt) failedAttempts.delete(k);
    });
  }
  const windowMs = LOCKOUT_WINDOW_SECONDS * 1000;
  const entry = failedAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    failedAttempts.set(key, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
  }
}

async function isBruteForceLimited(ip: string): Promise<boolean> {
  const [ipBlocked, globalBlocked] = await Promise.all([
    isBucketExceeded(`ratelimit:revalidate:fail:ip:${ip}`, MAX_FAILED_ATTEMPTS_PER_IP),
    isBucketExceeded("ratelimit:revalidate:fail:global", MAX_FAILED_ATTEMPTS_GLOBAL),
  ]);
  return ipBlocked || globalBlocked;
}

async function recordFailedAttempt(ip: string): Promise<void> {
  await Promise.all([
    incrementFailureBucket(`ratelimit:revalidate:fail:ip:${ip}`),
    incrementFailureBucket("ratelimit:revalidate:fail:global"),
  ]);
}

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

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  if (await isBruteForceLimited(clientIp)) {
    return NextResponse.json(
      { error: "Too many failed attempts" },
      { status: 429, headers: NO_STORE_HEADERS },
    );
  }

  // Reject secrets passed in URL query string to prevent log/Referer leakage
  if (
    request.nextUrl.searchParams.has("secret") ||
    request.nextUrl.searchParams.has("token")
  ) {
    return NextResponse.json(
      { error: "Secret must be passed via header" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const authHeader = request.headers.get("authorization");
  const bearerSecret = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const secret =
    request.headers.get("x-revalidate-secret")?.trim() || bearerSecret;
  const expectedSecret = process.env.NEXT_REVALIDATE_SECRET?.trim();

  if (
    !expectedSecret ||
    !secret ||
    !constantTimeSecretEqual(secret, expectedSecret)
  ) {
    await recordFailedAttempt(clientIp);
    return NextResponse.json(
      { error: "Invalid token" },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  let rawPath = request.nextUrl.searchParams.get("path") || "/";
  const contentType = request.headers.get("content-type") || "";
  if (contentType.toLowerCase().includes("application/json")) {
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
          { error: "Payload too large" },
          { status: 413, headers: NO_STORE_HEADERS },
        );
      }
    }

    const { text: rawBody, tooLarge } = await readBoundedText(
      request,
      MAX_BODY_BYTES,
    );
    if (tooLarge) {
      return NextResponse.json(
        { error: "Payload too large" },
        { status: 413, headers: NO_STORE_HEADERS },
      );
    }

    if (rawBody.trim().length > 0) {
      try {
        const body = JSON.parse(rawBody);
        if (body && typeof body.path === "string" && body.path.trim()) {
          rawPath = body.path.trim();
        }
      } catch {
        return NextResponse.json(
          { error: "Invalid JSON payload" },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
    }
  }

  const normalizedPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  if (!isAllowedRevalidatePath(normalizedPath)) {
    return NextResponse.json(
      { error: "Invalid path" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  try {
    revalidatePath(normalizedPath);
    return NextResponse.json(
      {
        revalidated: true,
        path: normalizedPath,
        now: Date.now(),
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to revalidate path" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }
}
