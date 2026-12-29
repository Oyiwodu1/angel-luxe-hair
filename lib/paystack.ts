import { createHmac, timingSafeEqual } from "node:crypto";
const PAYSTACK_BASE = "https://api.paystack.co";
function secretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  return key;
}
export async function initializePaystack(input: { email: string; amountKobo: number; reference: string; callbackUrl: string; metadata: Record<string, unknown> }) {
  const response = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${secretKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: input.email, amount: input.amountKobo, currency: "NGN", reference: input.reference, callback_url: input.callbackUrl, metadata: input.metadata }),
    cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok || !result.status) throw new Error(result.message || "Could not initialize Paystack payment.");
  return result.data as { authorization_url: string; access_code: string; reference: string };
}
export async function verifyPaystack(reference: string) {
  const response = await fetch(`${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secretKey()}` }, cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok || !result.status) throw new Error(result.message || "Could not verify payment.");
  return result.data as { status: string; reference: string; amount: number; currency: string; paid_at?: string; metadata?: Record<string, unknown> };
}
export function validPaystackSignature(rawBody: string, signature: string | null) {
  if (!signature || !process.env.PAYSTACK_SECRET_KEY) return false;
  const expected = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(rawBody).digest("hex");
  if (expected.length !== signature.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
