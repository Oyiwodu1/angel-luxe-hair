import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await prisma.siteSettings.findUnique({ where: { id: "homepage" } });
    return NextResponse.json({ settings: settings ?? null }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load site content", error);
    return NextResponse.json({ settings: null });
  }
}
