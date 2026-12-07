import { createHash, timingSafeEqual } from "node:crypto";
import { readJsonBody } from "@/lib/readJsonBody";
import { getStatus, isStatusType, setStatus } from "@/lib/statusStore";
import { NextResponse } from "next/server";

function digest(secret: string) {
  return createHash("sha256").update(secret).digest();
}

export async function GET() {
  return NextResponse.json(getStatus(), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const expectedSecret = process.env.STATUS_API_SECRET;
  if (!expectedSecret?.trim()) {
    return NextResponse.json({ error: "Status updates unavailable" }, { status: 503 });
  }

  const body = await readJsonBody(request, 2048);
  if (!body.ok) {
    const error = body.status === 413 ? "Request is too large" : "Invalid status payload";
    return NextResponse.json({ error }, { status: body.status });
  }

  const { status, secret } = body.value;
  if (typeof secret !== "string" || !timingSafeEqual(digest(secret), digest(expectedSecret))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isStatusType(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  return NextResponse.json(setStatus(status));
}
