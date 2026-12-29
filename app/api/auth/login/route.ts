import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, apiError, requestOriginAllowed } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
export async function POST(request: NextRequest) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (!user || !(await compare(parsed.data.password, user.passwordHash))) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    await createSession(user);
    return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { return apiError(error); }
}
