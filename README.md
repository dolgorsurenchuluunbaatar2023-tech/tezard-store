# Tezard.OS store

The online shop for Tezard.OS printable kits, coloring books and printables. Buyers pay with **QPay** (or bank transfer) and download their PDFs right away. Mongolian is the main language, with English at `/en`.

This guide is written for a non-developer. Follow it from top to bottom once, and the shop will be live. It takes about 1–2 hours, mostly waiting for accounts.

| Guide | What it covers |
|---|---|
| **This README** | Accounts, database, going live on Vercel, making yourself admin |
| [docs/QPAY.md](docs/QPAY.md) | Connecting your QPay merchant account and testing a payment |
| [docs/DEPLOY.md](docs/DEPLOY.md) | Connecting www.tezard.mn, email sending, analytics and the Facebook Pixel |
| [docs/FIRST-PRODUCT.md](docs/FIRST-PRODUCT.md) | Adding your first real product, bundles and discount codes |

---

## 1. Accounts you need

All have free plans that are enough to start.

| Service | What it does | Sign up |
|---|---|---|
| GitHub | Stores the code (already done) | github.com |
| Supabase | Database, customer sign-in, file storage | supabase.com |
| Vercel | Runs the website | vercel.com (sign up **with GitHub**) |
| Resend | Sends order emails | resend.com |
| QPay | Takes payments | Contact QPay to become a merchant (qpay.mn). Until then you can test with the sandbox. |
| Umami (optional) | Privacy-friendly visitor statistics | cloud.umami.is |
| Meta Pixel (optional) | Measures Facebook/Instagram ads | business.facebook.com › Events Manager |

## 2. Set up the database (Supabase)

1. In Supabase click **New project**. Name it `tezard`, choose a strong database password (save it somewhere safe), and pick the region **Singapore** (closest to Mongolia). Wait about 2 minutes.
2. Open **SQL Editor › New query**. Open the file [`supabase/migrations/0001_schema.sql`](supabase/migrations/0001_schema.sql) here on GitHub, click **Copy raw file**, paste it into Supabase, and click **Run**. You should see “Success”.
3. Do the same with [`supabase/seed.sql`](supabase/seed.sql). This adds 3 sample products, a free sample, a “3 for the price of 2” bundle and the code `TEZARD10`.
4. Turn on 6-digit sign-in codes: **Authentication › Emails › Templates › Magic Link**. Replace the message body with:

   ```html
   <h2>Tezard.OS</h2>
   <p>Таны нэвтрэх код / Your sign-in code:</p>
   <p style="font-size:28px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
   ```
   and set the subject to `Tezard.OS нэвтрэх код / sign-in code`. Do the same for the **Confirm signup** template.
5. **Authentication › URL Configuration**: set **Site URL** to your website address (your Vercel address for now, later `https://www.tezard.mn`).
6. **Project Settings › API**: keep this page open. You need the **Project URL**, the **anon public** key and the **service_role** key (secret!) in step 3.

> Supabase’s built-in email sender is limited to a few emails per hour. Before launch, connect Resend to Supabase so sign-in codes always arrive: see [docs/DEPLOY.md](docs/DEPLOY.md#3-emails).

## 3. Put the site online (Vercel)

1. In Vercel click **Add New › Project**, pick the `tezard-store` repository, and click **Import**.
2. Open **Environment Variables**. For every line in [`.env.example`](.env.example), add the name and your value. At minimum:
   - `NEXT_PUBLIC_SITE_URL`: leave as `https://www.tezard.mn` if the domain is connected, otherwise your Vercel address (you can change it later)
   - the three Supabase values from step 2.6
   - `HASH_SALT` and `QPAY_CALLBACK_SECRET`: long random text. Generate at [1password.com/password-generator](https://1password.com/password-generator) (choose 40+ characters, letters and numbers only)
   - the QPay values (sandbox values to start, see [docs/QPAY.md](docs/QPAY.md))
   - `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL`
3. Click **Deploy**. After about 2 minutes you get an address like `tezard-store.vercel.app`. Open it: the shop should show the sample products.

Whenever you change an environment variable later, go to **Deployments › ⋯ › Redeploy** so the change takes effect.

## 4. Make yourself admin

1. On your site, open `/account/sign-in`, enter your email, and type the 6-digit code you receive.
2. In Supabase **SQL Editor** run (with your email):
   ```sql
   update public.profiles set role = 'admin' where email = 'your@email.com';
   ```
3. Open `/admin` on your site. You now see the dashboard, orders, products, bundles, discount codes, reviews and settings.
4. In **Admin › Settings** fill in your real phone, email, Messenger link and bank account.

## 5. Before you launch

- [ ] Upload your real PDFs and photos for each product (or delete the samples) — [docs/FIRST-PRODUCT.md](docs/FIRST-PRODUCT.md)
- [ ] Delete the sample review: **Admin › Reviews › Hide**
- [ ] Switch QPay from sandbox to live and make one real test purchase — [docs/QPAY.md](docs/QPAY.md)
- [ ] Connect www.tezard.mn and verify your email domain — [docs/DEPLOY.md](docs/DEPLOY.md)
- [ ] Read the refund policy, terms and privacy pages (`src/content/pages.tsx`) and have them checked by someone who knows Mongolian consumer law
- [ ] Run PageSpeed Insights on your home page and a product page (pagespeed.web.dev). Aim for 90+ on mobile.
- [ ] Submit `https://www.tezard.mn/sitemap.xml` in Google Search Console

---

## How it works (short version)

- **Checkout in 3 steps:** email + phone → QPay (bank app buttons on phones, QR code on computers) → download page. No account needed.
- **Payment safety:** QPay’s notification doesn’t carry a signature, so the site never trusts it alone. It always asks QPay’s `payment/check` API whether the invoice was really paid, and the amount must match the order total. Otherwise the order is “held” and you get an email.
- **Downloads:** PDFs sit in a private storage bucket. Each purchase gets links valid for 24 hours and 5 downloads per file. Every click creates a fresh link that works for only 60 seconds, so links can’t be shared. Buyers can sign in to **My Downloads** any time to download again.
- **Bank transfer:** buyers see your account and the order number to use as the reference. You confirm in **Admin › Orders › Mark as paid**, and the buyer gets their link automatically.
- **Prices are always checked on the server.** The browser shows a preview, but the order total comes from the database.
- **Adding Stripe/PayPal later:** create `src/lib/payments/stripe.ts` implementing the `PaymentProvider` interface in `src/lib/payments/types.ts`, and add it to `src/lib/payments/registry.ts`.

## Folder map

```
supabase/
  migrations/0001_schema.sql   all tables, security rules (RLS), storage buckets
  seed.sql                     sample products
src/
  proxy.ts                     language routing (/ = Mongolian, /en = English), login session refresh
  app/[lang]/(store)/          every customer page (home, products, cart, checkout, downloads, account, help)
  app/[lang]/admin/            admin dashboard
  app/api/                     QPay callback, payment status, downloads, CSV export
  app/sitemap.ts, robots.ts    SEO files
  components/                  page building blocks (header, product card, gallery…)
  content/pages.tsx            FAQ, how to print, refund, terms, privacy text (edit here)
  lib/
    i18n/mn.ts, en.ts          all website wording in Mongolian and English (edit here)
    payments/                  QPay + bank transfer, pluggable for more providers
    orders.ts                  creating orders, confirming payments, download grants
    pricing.ts                 bundles and discount codes
    catalog.ts                 product data (cached, refreshed when you save in admin)
    email.ts                   order and transfer emails
public/seed/                   placeholder images for the sample products
scripts/upload-seed-files.mjs  uploads demo PDFs for the samples (optional)
```

## For developers

```bash
cp .env.example .env.local   # fill in values
npm install
npm run dev                  # http://localhost:3000
npm run typecheck && npm run lint && npm run build
npm run seed:files           # optional: demo PDFs for seeded products
```

Next.js 16 (App Router, Cache Components, `proxy.ts`), React 19, Supabase (`@supabase/ssr`), Resend, Zod. Without Supabase variables the storefront runs on built-in demo data (`src/lib/demo-data.ts`) so the design can be previewed; checkout needs Supabase.
