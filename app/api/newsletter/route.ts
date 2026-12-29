import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
export async function POST(request: NextRequest) {
  const parsed = z.object({ email: z.email().transform(value => value.toLowerCase()) }).safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  await prisma.newsletterSubscriber.upsert({
    where: { email: parsed.data.email }, create: { email: parsed.data.email }, update: {}
  });
  return NextResponse.json({ success: true }, { status: 201 });
}
