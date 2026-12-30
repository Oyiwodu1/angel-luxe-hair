import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requestOriginAllowed } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!requestOriginAllowed(request)) {
    return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    return NextResponse.json({ error: "Administrator setup is not configured correctly." }, { status: 503 });
  }

  try {
    const existingAdmin = await prisma.user.findFirst({ where: { role: "ADMIN" }, select: { id: true } });
    if (existingAdmin) {
      return NextResponse.json({ error: "An administrator account already exists. Setup is closed." }, { status: 409 });
    }

    const passwordHash = await hash(password, 12);
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { email },
        update: { role: "ADMIN", passwordHash },
        create: {
          name: process.env.ADMIN_NAME || "Angeluxe Hair Admin",
          email,
          role: "ADMIN",
          passwordHash,
          cart: { create: {} }
        }
      });
      await tx.cart.upsert({
        where: { userId: user.id },
        update: {},
        create: { userId: user.id }
      });
    });

    return NextResponse.json({ success: true, message: "Administrator account created. Sign in at /admin/login." });
  } catch (error) {
    console.error("Admin bootstrap failed:", error);
    return NextResponse.json({ error: "Administrator setup failed. Please check the deployment logs." }, { status: 500 });
  }
}
