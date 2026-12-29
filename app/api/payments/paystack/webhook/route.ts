import { NextRequest, NextResponse } from "next/server";
import { validPaystackSignature, verifyPaystack } from "@/lib/paystack";
import { completePaidOrder } from "@/lib/complete-payment";
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  if (!validPaystackSignature(rawBody, request.headers.get("x-paystack-signature")))
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  try {
    const event = JSON.parse(rawBody);
    if (event.event === "charge.success" && typeof event.data?.reference === "string") {
      const verified = await verifyPaystack(event.data.reference);
      if (verified.status === "success") await completePaidOrder({
        reference: verified.reference, amountKobo: verified.amount, currency: verified.currency,
        paidAt: verified.paid_at, raw: verified
      });
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Paystack webhook processing failed:", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
