import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, requireUser } from "@/lib/auth";
export async function GET() {
  try {
    const user = await requireUser();
    const orders = await prisma.order.findMany({
      where: { userId: user.id }, orderBy: { createdAt: "desc" },
      include: { items: true }, take: 50
    });
    return NextResponse.json({ orders });
  } catch (error) { return apiError(error); }
}
