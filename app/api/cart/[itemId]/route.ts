import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, requireUser, requestOriginAllowed } from "@/lib/auth";
export async function PATCH(request: NextRequest, context: { params: Promise<{ itemId: string }> }) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    const user = await requireUser();
    const { itemId } = await context.params;
    const body = await request.json();
    if (!Number.isInteger(body.quantity) || body.quantity < 1 || body.quantity > 20) return NextResponse.json({ error: "Quantity must be between 1 and 20." }, { status: 400 });
    const item = await prisma.cartItem.findFirst({ where: { id: itemId, cart: { userId: user.id } }, include: { variant: true } });
    if (!item) return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
    if (body.quantity > item.variant.stock) return NextResponse.json({ error: "Not enough stock available." }, { status: 409 });
    return NextResponse.json({ item: await prisma.cartItem.update({ where: { id: itemId }, data: { quantity: body.quantity } }) });
  } catch (error) { return apiError(error); }
}
export async function DELETE(request: NextRequest, context: { params: Promise<{ itemId: string }> }) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    const user = await requireUser();
    const { itemId } = await context.params;
    const item = await prisma.cartItem.findFirst({ where: { id: itemId, cart: { userId: user.id } } });
    if (!item) return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
    await prisma.cartItem.delete({ where: { id: itemId } });
    return NextResponse.json({ success: true });
  } catch (error) { return apiError(error); }
}
