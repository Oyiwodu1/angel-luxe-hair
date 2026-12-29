import { NextRequest, NextResponse } from "next/server";
import { clearSession, requestOriginAllowed } from "@/lib/auth";
export async function POST(request: NextRequest) {
  if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  await clearSession();
  return NextResponse.json({ success: true });
}
