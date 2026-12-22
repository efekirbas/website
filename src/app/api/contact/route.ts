import { sendEmail } from "@/lib/emailService";
import { NextResponse } from "next/server";
import { z } from "zod";
import { kv } from "@vercel/kv";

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

const ipRateLimitMap = new Map<string, { count: number; resetAt: number }>();

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const IP_PATTERN = /^[a-fA-F0-9:.]{3,45}$/;

function extractTrustedClientIp(request: Request): string {
  const candidates = [
    request.headers.get("x-vercel-forwarded-for"),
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

    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 32768) {
      return NextResponse.json(
        { error: "Payload too large" },
        { status: 413, headers: NO_STORE_HEADERS },
      );
    }

    const clientIp = extractTrustedClientIp(request);

    if (await checkRateLimit(clientIp)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429, headers: NO_STORE_HEADERS },
      );
    }

    const rawBody = await request.text();
    if (rawBody.length > 32768) {
      return NextResponse.json(
        { error: "Payload too large" },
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
          error: "Validation failed",
          details: validationResult.error.flatten().fieldErrors,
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
        { error: "Submission rejected. Please wait a moment and try again." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const emailResult = await sendEmail(formData);

    if (!emailResult.success) {
      return NextResponse.json(
        { error: "Failed to send email" },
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
      { error: "Internal server error" },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
