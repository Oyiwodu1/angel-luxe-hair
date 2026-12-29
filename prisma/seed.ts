import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) before running the seed.");
  }
  await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN" },
    create: { name: process.env.ADMIN_NAME || "Angel Luxe Admin", email, role: "ADMIN", passwordHash: await hash(password, 12), cart: { create: {} } }
  });
  await prisma.coupon.upsert({
    where: { code: "ANGEL10" },
    update: {},
    create: { code: "ANGEL10", percentOff: 10, active: true, minimumAmount: 0 }
  });
  console.log("Angel Luxe admin account and ANGEL10 demo coupon are ready.");
}
main().catch(error => { console.error(error); process.exit(1); }).finally(async () => prisma.$disconnect());
