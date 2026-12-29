import { prisma } from "@/lib/prisma";

export async function completePaidOrder(input: {
  reference: string; amountKobo: number; currency: string; raw?: unknown; paidAt?: string;
}) {
  const order = await prisma.order.findUnique({ where: { paymentReference: input.reference }, include: { items: true } });
  if (!order) throw new Error("No order matches this payment reference.");
  if (input.currency !== "NGN" || input.amountKobo !== order.total * 100) throw new Error("Verified payment amount does not match the order.");
  if (order.paymentStatus === "SUCCESS") return order;
  await prisma.$transaction(async tx => {
    const current = await tx.order.findUnique({ where: { id: order.id } });
    if (!current) throw new Error("Order not found.");
    if (current.paymentStatus === "SUCCESS") return;
    for (const item of order.items) {
      const updated = await tx.productVariant.updateMany({
        where: { id: item.variantId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } }
      });
      if (updated.count !== 1) throw new Error(`Insufficient stock for ${item.productName}. Contact the store.`);
    }
    await tx.order.update({
      where: { id: order.id },
      data: { paymentStatus: "SUCCESS", status: "PROCESSING", paidAt: input.paidAt ? new Date(input.paidAt) : new Date() }
    });
    await tx.paymentEvent.upsert({
      where: { reference: input.reference },
      create: { reference: input.reference, status: "SUCCESS", amount: input.amountKobo, raw: input.raw as object ?? undefined },
      update: { status: "SUCCESS", amount: input.amountKobo, raw: input.raw as object ?? undefined }
    });
    await tx.cartItem.deleteMany({ where: { cart: { userId: order.userId } } });
    if (order.couponId) await tx.coupon.update({ where: { id: order.couponId }, data: { usedCount: { increment: 1 } } });
  }, { isolationLevel: "Serializable" });
  return prisma.order.findUnique({ where: { id: order.id }, include: { items: true } });
}
