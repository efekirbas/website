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

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const authHeader = request.headers.get("authorization");
  const bearerSecret = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const secret =
    request.headers.get("x-revalidate-secret") ||
    bearerSecret ||
    searchParams.get("secret");
  const expectedSecret = process.env.NEXT_REVALIDATE_SECRET;

  if (!expectedSecret || !secret || !constantTimeEqual(secret, expectedSecret)) {
    return NextResponse.json(
      { error: "Invalid token" },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  const rawPath = searchParams.get("path") || "/";
  if (
    rawPath.startsWith("//") ||
    rawPath.includes("\\") ||
    rawPath.includes("..") ||
    !/^\/[a-zA-Z0-9_\-\/]*$/.test(rawPath.startsWith("/") ? rawPath : `/${rawPath}`)
  ) {
    return NextResponse.json(
      { error: "Invalid path" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const path = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;

  try {
    revalidatePath(path);
    return NextResponse.json(
      {
        revalidated: true,
        message: `Revalidation request for path: ${path} is successful`,
        now: Date.now(),
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to revalidate path" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }
}
