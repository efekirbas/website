import { verifyRecaptchaToken } from "@/lib/recaptcha";
import { sendEmail } from "@/lib/emailService";
import { NextResponse } from "next/server";
import { z } from "zod";
import { kv } from "@vercel/kv";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name must be at most 100 characters"),
  email: z.string().trim().email("Invalid email address").max(100, "Email must be at most 100 characters"),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(200, "Subject must be at most 200 characters"),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000, "Message must be at most 5000 characters"),
  recaptchaToken: z.string().min(1, "reCAPTCHA token is required").max(4096, "Token is too long"),
});

const ipRateLimitMap = new Map<string, { count: number; resetAt: number }>();

async function checkRateLimit(ip: string): Promise<boolean> {
  const hasKv = Boolean(
    process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN,
  );
  if (hasKv) {
    try {
      const key = `ratelimit:contact:${ip}`;
      const count = await kv.incr(key);
      if (count === 1) {
        await kv.expire(key, 600); // 10 minutes
      }
      return count > 5;
    } catch {
      // Fallback to in-memory
    }
  }

  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const record = ipRateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    ipRateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (record.count >= 5) {
    return true;
  }
  record.count += 1;
  return false;
}

export async function POST(request: Request) {
  try {
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 32768) {
      return NextResponse.json(
        { error: "Payload too large" },
        { status: 413 },
      );
    }

    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    if (clientIp !== "unknown" && (await checkRateLimit(clientIp))) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 },
      );
    }

    const body = await request.json();

    const validationResult = contactSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { recaptchaToken, ...formData } = validationResult.data;

    const verification = await verifyRecaptchaToken(recaptchaToken);

    if (!verification.success || verification.score < 0.5) {
      return NextResponse.json(
        { error: "reCAPTCHA verification failed" },
        { status: 400 },
      );
    }

    const emailResult = await sendEmail(formData);

    if (!emailResult.success) {
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 },
      );
    }

    return NextResponse.json({ message: "Message sent successfully" });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
