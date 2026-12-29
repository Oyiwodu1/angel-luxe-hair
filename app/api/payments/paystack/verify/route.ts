import { NextRequest, NextResponse } from "next/server";
import { verifyPaystack } from "@/lib/paystack";
import { completePaidOrder } from "@/lib/complete-payment";
import { apiError, requireUser } from "@/lib/auth";
export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const { reference } = await request.json();
    if (typeof reference !== "string" || reference.length > 120) return NextResponse.json({ error: "Invalid payment reference." }, { status: 400 });
    const ownedOrder = await (await import("@/lib/prisma")).prisma.order.findFirst({ where: { paymentReference: reference, userId: user.id } });
    if (!ownedOrder) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const payment = await verifyPaystack(reference);
    if (payment.status !== "success") return NextResponse.json({ error: "Payment has not been completed." }, { status: 402 });
    const order = await completePaidOrder({ reference: payment.reference, amountKobo: payment.amount, currency: payment.currency, paidAt: payment.paid_at, raw: payment });
    if (order?.userId !== user.id) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    return NextResponse.json({ success: true, orderNumber: order.orderNumber, status: order.status });
  } catch (error) { return apiError(error); }
}
