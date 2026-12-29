import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, requireAdmin, requestOriginAllowed } from "@/lib/auth";
import { productSchema } from "@/lib/validators";
export async function GET() {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({ include: { variants: true }, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ products });
  } catch (error) { return apiError(error); }
}
export async function POST(request: NextRequest) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    await requireAdmin();
    const parsed = productSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid product details." }, { status: 400 });
    const { variants, ...product } = parsed.data;
    const created = await prisma.product.create({
      data: { ...product, variants: { create: variants } },
      include: { variants: true }
    });
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) { return apiError(error); }
}
