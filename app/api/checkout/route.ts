import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, requireUser, requestOriginAllowed } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validators";
import { initializePaystack } from "@/lib/paystack";

export async function POST(request: NextRequest) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    const user = await requireUser();
    const parsed = checkoutSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check your checkout details." }, { status: 400 });
    const data = parsed.data;
    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      include: { items: { include: { variant: { include: { product: true } } } } }
    });
    if (!cart?.items.length) return NextResponse.json({ error: "Your shopping bag is empty." }, { status: 400 });
    for (const item of cart.items) {
      if (!item.variant.active || item.variant.product.status !== "ACTIVE") return NextResponse.json({ error: `${item.variant.product.name} is no longer available.` }, { status: 409 });
      if (item.quantity > item.variant.stock) return NextResponse.json({ error: `Only ${item.variant.stock} unit(s) remain for ${item.variant.product.name}.` }, { status: 409 });
    }
    const subtotal = cart.items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
    let coupon = null;
    let discount = 0;
    if (data.couponCode) {
      coupon = await prisma.coupon.findUnique({ where: { code: data.couponCode.toUpperCase() } });
      const now = new Date();
      if (!coupon || !coupon.active || (coupon.startsAt && coupon.startsAt > now) || (coupon.expiresAt && coupon.expiresAt < now) ||
        (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) || subtotal < coupon.minimumAmount) {
        return NextResponse.json({ error: "This coupon is invalid or cannot be applied to this order." }, { status: 400 });
      }
      discount = coupon.percentOff ? Math.floor(subtotal * coupon.percentOff / 100) : Math.min(coupon.amountOff ?? 0, subtotal);
    }
    let deliveryZone = null;
    if (data.fulfilment === "DELIVERY") {
      const normalizedState = data.state?.trim().toLowerCase();
      if (!["fct", "abuja", "federal capital territory"].includes(normalizedState || "")) {
        return NextResponse.json({ error: "Delivery is currently available within Abuja only." }, { status: 400 });
      }
      deliveryZone = await prisma.deliveryZone.findFirst({ where: { id: data.deliveryZoneId, active: true } });
      if (!deliveryZone) return NextResponse.json({ error: "Choose a valid delivery area. Please refresh checkout and try again." }, { status: 400 });
    }
    const deliveryFee = deliveryZone?.fee ?? 0;
    const total = subtotal - discount + deliveryFee;
    const orderNumber = `ALH-${Date.now().toString().slice(-8)}`;
    const reference = data.paymentMethod === "PAYSTACK" ? `alh_${randomUUID().replace(/-/g, "")}` : null;
    const order = await prisma.order.create({
      data: {
        orderNumber, userId: user.id, paymentMethod: data.paymentMethod, fulfilment: data.fulfilment,
        email: data.email.toLowerCase(), phone: data.phone, recipient: data.recipient,
        addressLine: data.fulfilment === "DELIVERY" ? data.addressLine : null,
        city: data.fulfilment === "DELIVERY" ? data.city : null,
        state: data.fulfilment === "DELIVERY" ? data.state : null,
        deliveryNotes: data.deliveryNotes, subtotal, discount, deliveryFee, deliveryZoneName: deliveryZone?.name ?? null, total, couponId: coupon?.id,
        paymentReference: reference,
        items: { create: cart.items.map(item => ({
          variantId: item.variantId, productName: item.variant.product.name, sku: item.variant.sku,
          options: { length: item.variant.length, laceType: item.variant.laceType, density: item.variant.density, capSize: item.variant.capSize },
          unitPrice: item.variant.price, quantity: item.quantity, lineTotal: item.variant.price * item.quantity
        })) }
      },
      include: { items: true }
    });
    if (data.paymentMethod === "BANK_TRANSFER") {
      return NextResponse.json({ order: { id: order.id, orderNumber, total, paymentStatus: order.paymentStatus }, payment: { method: "BANK_TRANSFER", instructions: "Your order is reserved as awaiting payment. The store's verified bank details must be configured before displaying transfer instructions." } }, { status: 201 });
    }
    try {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
      const payment = await initializePaystack({
        email: data.email, amountKobo: total * 100, reference: reference!,
        callbackUrl: `${siteUrl}/payment/verify`,
        metadata: { orderId: order.id, orderNumber, userId: user.id }
      });
      await prisma.order.update({ where: { id: order.id }, data: { paymentUrl: payment.authorization_url } });
      return NextResponse.json({ order: { id: order.id, orderNumber, total }, payment: { method: "PAYSTACK", authorizationUrl: payment.authorization_url, reference } }, { status: 201 });
    } catch (error) {
      await prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } });
      throw error;
    }
  } catch (error) { return apiError(error); }
}
