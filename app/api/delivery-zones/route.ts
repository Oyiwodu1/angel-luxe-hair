import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const state = new URL(request.url).searchParams.get("state")?.trim();
    if (!state) return NextResponse.json({ zones: [] });
    const zones = await prisma.deliveryZone.findMany({
      where: { active: true, state: { equals: state, mode: "insensitive" } },
      select: { id: true, name: true, fee: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return NextResponse.json({ zones });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Delivery areas are temporarily unavailable." }, { status: 500 });
  }
}
