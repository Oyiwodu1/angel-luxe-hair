# Angel Luxe Hair — Backend setup

The backend uses Next.js Route Handlers, PostgreSQL, Prisma, bcrypt password hashing, signed HTTP-only session cookies and Paystack server-side verification.

## 1. Requirements

- Node.js 20.9 or newer
- PostgreSQL database (Neon, Supabase or another PostgreSQL host)
- Paystack account and secret key (start with a test key)

## 2. Install

```bash
npm install
```

## 3. Configure environment

Copy `.env.example` to `.env` locally. Do not commit `.env` or put secret values in any `NEXT_PUBLIC_*` variable.

- `DATABASE_URL`: PostgreSQL connection string.
- `AUTH_SECRET`: random secret with at least 32 characters.
- `PAYSTACK_SECRET_KEY`: use the Paystack test secret while developing.
- `NEXT_PUBLIC_SITE_URL`: local or deployed canonical website URL.
- `DELIVERY_FEE_KOBO`: delivery charge expressed in kobo; `250000` means ₦2,500.\n- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: private Cloudinary credentials used for authenticated admin media uploads. Never expose the API secret in a `NEXT_PUBLIC_*` variable.

Generate a secure auth secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 4. Create database tables

```bash
npx prisma generate
npx prisma migrate deploy
```

For production deployments, run `npm run db:deploy` instead of `migrate dev`.

## 5. Create the first administrator

Set these environment variables temporarily in your terminal, then run the seed script. Choose a unique password of at least 12 characters.

PowerShell:

```powershell
$env:ADMIN_EMAIL="owner@example.com"
$env:ADMIN_PASSWORD="use-a-long-unique-password"
$env:ADMIN_NAME="Angel Luxe Store Owner"
npm run db:seed
```

The seed creates or promotes that account to the ADMIN role and creates the demo coupon `ANGEL10`. Never use a sample password in production.

## 6. Run locally

```bash
npm run dev
```

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create customer account |
| POST | `/api/auth/login` | Public | Sign in |
| POST | `/api/auth/logout` | Customer | Sign out |
| GET | `/api/auth/me` | Customer | Current account |
| GET | `/api/products` | Public | Active catalogue and variations |
| GET/POST | `/api/cart` | Customer | Read cart / add variant |
| PATCH/DELETE | `/api/cart/:itemId` | Customer | Change quantity / remove |
| POST | `/api/checkout` | Customer | Create order and start Paystack or bank-transfer flow |
| GET | `/api/orders` | Customer | Customer order history |
| POST | `/api/payments/paystack/verify` | Customer | Verify own Paystack order |
| POST | `/api/payments/paystack/webhook` | Paystack | Signed payment webhook |
| GET/POST | `/api/admin/products` | Admin | List / create products with variations |
| GET | `/api/admin/orders` | Admin | List orders |
| PATCH | `/api/admin/orders/:orderId` | Admin | Update fulfilment / confirm a bank transfer |
| POST | `/api/newsletter` | Public | Subscribe an email |\n| GET | `/api/site-content` | Public | Read published homepage content |\n| GET/PATCH | `/api/admin/site-content` | Admin | Read / publish homepage content |\n| POST | `/api/admin/media` | Admin | Securely upload homepage images and videos to Cloudinary |

All monetary values stored by the application are whole NGN naira. Paystack requests are converted to kobo at the gateway boundary.

## Paystack dashboard setup

Configure this webhook URL in the Paystack dashboard:

`https://YOUR_DOMAIN/api/payments/paystack/webhook`

The server validates Paystack's HMAC signature and independently verifies successful transactions with Paystack before marking an order paid. Do not mark a transfer paid merely because a customer uploads a receipt; an administrator must reconcile the funds in the bank account and confirm the transfer in the admin API.

## Homepage content manager\n\nThe admin dashboard includes `/admin/content`, where the store owner can update the logo, hero video, fallback hero image, collection images and announcement bar. Media uploads are stored in Cloudinary; configure all three `CLOUDINARY_*` environment variables in the hosting platform before using the upload controls. Images are limited to 10 MB; videos are limited to 50 MB. Saving content updates the homepage settings stored in PostgreSQL.\n\n## Important before launch

- Connect the existing storefront, cart, account and admin screens to these API routes; the current screens still contain preview/sample data.
- Configure and test the real bank account details and manual reconciliation process. No bank account number is included in this repository.
- Add production rate limiting, email verification, password reset, transactional email, monitoring and backups.
- Configure the deployment platform's environment variables and run database migrations.
- Review delivery fees, product prices, stock and product images with the store owner.
- Test Paystack in test mode end-to-end before switching to live keys.
- Protect admin access; never promote a customer through a public endpoint. Use the seed process for the first administrator.

This repository contains the backend implementation, but it is not yet deployed or connected to a production database/payment account.
