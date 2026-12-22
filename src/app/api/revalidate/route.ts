import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export const runtime = "edge";

function constantTimeEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }
  const aLen = a.length;
  const bLen = b.length;
  const maxLen = Math.max(aLen, bLen);
  let mismatch = aLen ^ bLen;
  for (let i = 0; i < maxLen; i++) {
    const charA = i < aLen ? a.charCodeAt(i) : 0;
    const charB = i < bLen ? b.charCodeAt(i) : 0;
    mismatch |= charA ^ charB;
  }
  return mismatch === 0;
}

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

const ALLOWED_EXACT_PATHS = new Set([
  "/",
  "/blog",
  "/repositories",
  "/sitemap.xml",
  "/rss.xml",
  "/robots.txt",
]);

function isAllowedRevalidatePath(path: string): boolean {
  if (!path || path.length > 200) return false;
  if (ALLOWED_EXACT_PATHS.has(path)) return true;
  return /^\/blog\/[a-zA-Z0-9_-]{1,120}$/.test(path);
}

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-vercel-forwarded-for")?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "unknown"
  );
}

function isBruteForceLimited(ip: string): boolean {
  const now = Date.now();
  if (failedAttempts.size > 500) {
    failedAttempts.forEach((v, k) => {
      if (now > v.resetAt) failedAttempts.delete(k);
    });
  }
  const entry = failedAttempts.get(ip);
  return Boolean(entry && now <= entry.resetAt && entry.count >= 10);
}

function recordFailedAttempt(ip: string) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = failedAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    failedAttempts.set(ip, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
  }
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  if (isBruteForceLimited(clientIp)) {
    return NextResponse.json(
      { error: "Too many failed attempts" },
      { status: 429, headers: NO_STORE_HEADERS },
    );
  }

  // Reject secrets passed in URL query string to prevent log/Referer leakage
  if (request.nextUrl.searchParams.has("secret")) {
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
    !constantTimeEqual(secret, expectedSecret)
  ) {
    recordFailedAttempt(clientIp);
    return NextResponse.json(
      { error: "Invalid token" },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  let rawPath = request.nextUrl.searchParams.get("path") || "/";
  const contentType = request.headers.get("content-type") || "";
  if (contentType.toLowerCase().includes("application/json")) {
    try {
      const body = await request.json();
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
