import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, requireAdmin, requestOriginAllowed } from "@/lib/auth";

const allowed = ["logoUrl", "heroVideoUrl", "heroImageUrl", "categoryImages", "promoBannerText"] as const;

export async function GET() {
  try {
    await requireAdmin();
    const settings = await prisma.siteSettings.findUnique({ where: { id: "homepage" } });
    return NextResponse.json({ settings });
  } catch (error) { return apiError(error); }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    await requireAdmin();
    const body = await request.json();
    const data: Record<string, unknown> = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(body, key)) data[key] = body[key];
    }
    for (const key of ["logoUrl", "heroVideoUrl", "heroImageUrl", "promoBannerText"] as const) {
      const value = data[key];
      if (value !== undefined && value !== null && (typeof value !== "string" || value.length > 2000)) {
        return NextResponse.json({ error: `Invalid ${key} value.` }, { status: 400 });
      }
    }
    if (data.categoryImages !== undefined && (typeof data.categoryImages !== "object" || data.categoryImages === null || Array.isArray(data.categoryImages))) {
      return NextResponse.json({ error: "Category images must be an object." }, { status: 400 });
    }
    const settings = await prisma.siteSettings.upsert({
      where: { id: "homepage" },
      create: { id: "homepage", ...data },
      update: data
    });
    return NextResponse.json({ settings });
  } catch (error) { return apiError(error); }
}
