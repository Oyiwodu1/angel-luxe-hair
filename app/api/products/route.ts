import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const query = searchParams.get("q");
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE", ...(category && category !== "All styles" ? { category } : {}),
      ...(query ? { name: { contains: query, mode: "insensitive" } } : {}) },
    include: { variants: { where: { active: true }, select: { id: true, sku: true, length: true, laceType: true, density: true, capSize: true, price: true, stock: true } } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }]
  });
  return NextResponse.json({ products });
}
