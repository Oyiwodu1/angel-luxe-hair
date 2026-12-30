import { z } from "zod";
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().transform(v => v.toLowerCase()),
  password: z.string().min(8).max(100),
  phone: z.string().trim().max(30).optional()
});
export const loginSchema = z.object({
  email: z.email().transform(v => v.toLowerCase()),
  password: z.string().min(1).max(100)
});
export const addCartSchema = z.object({ variantId: z.string().min(1), quantity: z.number().int().min(1).max(20) });
export const checkoutSchema = z.object({
  fulfilment: z.enum(["DELIVERY", "PICKUP"]),
  paymentMethod: z.enum(["PAYSTACK", "BANK_TRANSFER"]),
  phone: z.string().trim().min(7).max(30),
  recipient: z.string().trim().min(2).max(100),
  email: z.email(),
  addressLine: z.string().trim().max(300).optional(),
  deliveryZoneId: z.string().min(1).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  deliveryNotes: z.string().trim().max(500).optional(),
  couponCode: z.string().trim().max(40).optional()
}).superRefine((data, ctx) => {
  if (data.fulfilment === "DELIVERY" && (!data.addressLine || !data.city || !data.state || !data.deliveryZoneId))
    ctx.addIssue({ code: "custom", message: "Delivery address, city and state are required.", path: ["addressLine"] });
});
export const productSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(2).max(160),
  description: z.string().min(5),
  category: z.string().min(2).max(80),
  images: z.array(z.url()).max(12).default([]),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("DRAFT"),
  featured: z.boolean().default(false),
  variants: z.array(z.object({
    sku: z.string().min(2).max(80), length: z.string().min(1), laceType: z.string().min(1),
    density: z.string().min(1), capSize: z.string().min(1), price: z.number().int().positive(), stock: z.number().int().min(0)
  })).min(1)
});
