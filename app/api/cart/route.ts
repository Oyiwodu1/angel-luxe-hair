import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, requireUser, requestOriginAllowed } from "@/lib/auth";
import { addCartSchema } from "@/lib/validators";
export async function GET() {
  try {
    const user = await requireUser();
    const cart = await prisma.cart.upsert({ where: { userId: user.id }, create: { userId: user.id }, update: {} });
    const items = await prisma.cartItem.findMany({
      where: { cartId: cart.id },
      include: { variant: { include: { product: { select: { name: true, slug: true, images: true, status: true } } } } }
    });
    return NextResponse.json({ items });
  } catch (error) { return apiError(error); }
}
export async function POST(request: NextRequest) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    const user = await requireUser();
    const parsed = addCartSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid product or quantity." }, { status: 400 });
    const variant = await prisma.productVariant.findFirst({ where: { id: parsed.data.variantId, active: true, product: { status: "ACTIVE" } } });
    if (!variant) return NextResponse.json({ error: "This product option is unavailable." }, { status: 404 });
    const cart = await prisma.cart.upsert({ where: { userId: user.id }, create: { userId: user.id }, update: {} });
    const existing = await prisma.cartItem.findUnique({ where: { cartId_variantId: { cartId: cart.id, variantId: variant.id } } });
    const quantity = (existing?.quantity ?? 0) + parsed.data.quantity;
    if (quantity > variant.stock) return NextResponse.json({ error: "There is not enough stock for that quantity." }, { status: 409 });
    const item = await prisma.cartItem.upsert({
      where: { cartId_variantId: { cartId: cart.id, variantId: variant.id } },
      create: { cartId: cart.id, variantId: variant.id, quantity: parsed.data.quantity },
      update: { quantity }
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) { return apiError(error); }
}
