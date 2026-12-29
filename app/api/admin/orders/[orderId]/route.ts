import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, requireAdmin, requestOriginAllowed } from "@/lib/auth";
export async function PATCH(request: NextRequest, context: { params: Promise<{ orderId: string }> }) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    await requireAdmin();
    const { orderId } = await context.params;
    const body = await request.json();
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const allowedStatuses = ["PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
    const data: { status?: "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED"; paymentStatus?: "SUCCESS" } = {};
    if (body.status !== undefined) {
      if (!allowedStatuses.includes(body.status)) return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
      if (body.status !== "CANCELLED" && order.paymentStatus !== "SUCCESS") return NextResponse.json({ error: "Only paid orders can move through fulfilment." }, { status: 409 });
      data.status = body.status;
    }
    if (body.confirmBankTransfer === true) {
      if (order.paymentMethod !== "BANK_TRANSFER" || order.paymentStatus !== "PENDING") return NextResponse.json({ error: "This order is not awaiting bank transfer verification." }, { status: 409 });
      await prisma.$transaction(async tx => {
        const latest = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
        if (!latest || latest.paymentStatus !== "PENDING") throw new Error("Order has already been processed.");
        for (const item of latest.items) {
          const changed = await tx.productVariant.updateMany({ where: { id: item.variantId, stock: { gte: item.quantity } }, data: { stock: { decrement: item.quantity } } });
          if (changed.count !== 1) throw new Error("Insufficient stock to confirm this transfer.");
        }
        await tx.order.update({ where: { id: orderId }, data: { paymentStatus: "SUCCESS", status: "PROCESSING", paidAt: new Date() } });
        await tx.cartItem.deleteMany({ where: { cart: { userId: latest.userId } } });
        if (latest.couponId) await tx.coupon.update({ where: { id: latest.couponId }, data: { usedCount: { increment: 1 } } });
      }, { isolationLevel: "Serializable" });
    } else if (Object.keys(data).length) {
      await prisma.order.update({ where: { id: orderId }, data });
    }
    const updated = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
    return NextResponse.json({ order: updated });
  } catch (error) { return apiError(error); }
}
