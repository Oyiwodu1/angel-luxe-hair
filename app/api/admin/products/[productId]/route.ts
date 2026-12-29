import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, requireAdmin, requestOriginAllowed } from "@/lib/auth";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  description: z.string().min(5).optional(),
  category: z.string().min(2).max(80).optional(),
  images: z.array(z.url()).max(12).optional(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
  featured: z.boolean().optional()
}).refine(data => Object.keys(data).length > 0, "Add at least one field to update.");

export async function PATCH(request: NextRequest, context: { params: Promise<{ productId: string }> }) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    await requireAdmin();
    const { productId } = await context.params;
    const parsed = updateSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid product details." }, { status: 400 });
    const product = await prisma.product.update({ where: { id: productId }, data: parsed.data, include: { variants: true } });
    return NextResponse.json({ product });
  } catch (error) { return apiError(error); }
}
