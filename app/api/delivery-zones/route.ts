import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const zones = await prisma.deliveryZone.findMany({
      where: { active: true },
      select: { id: true, name: true, fee: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return NextResponse.json({ zones });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Delivery areas are temporarily unavailable." }, { status: 500 });
  }
}
