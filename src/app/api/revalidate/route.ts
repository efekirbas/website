import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export const runtime = "edge";

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const secret = searchParams.get("secret");
  const expectedSecret = process.env.NEXT_REVALIDATE_SECRET;

  if (!expectedSecret || !secret || !constantTimeEqual(secret, expectedSecret)) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  const rawPath = searchParams.get("path") || "/";
  const path = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;

  try {
    revalidatePath(path);
    return NextResponse.json(
      {
        revalidated: true,
        message: `Revalidation request for path: ${path} is successful`,
        now: Date.now(),
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to revalidate path" },
      { status: 400 },
    );
  }
}
