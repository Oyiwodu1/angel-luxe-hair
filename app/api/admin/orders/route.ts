import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, requireAdmin } from "@/lib/auth";
export async function GET() {
  try {
    await requireAdmin();
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" }, take: 100,
      include: { user: { select: { name: true, email: true } }, items: true }
    });
    return NextResponse.json({ orders });
  } catch (error) { return apiError(error); }
}
