import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, apiError, requestOriginAllowed } from "@/lib/auth";
import { registerSchema } from "@/lib/validators";
export async function POST(request: NextRequest) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    const parsed = registerSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid details." }, { status: 400 });
    const { name, email, password, phone } = parsed.data;
    if (await prisma.user.findUnique({ where: { email } })) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    const user = await prisma.user.create({
      data: { name, email, phone, passwordHash: await hash(password, 12), cart: { create: {} } },
      select: { id: true, name: true, email: true, role: true }
    });
    await createSession(user);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) { return apiError(error); }
}
