# Domain, email and analytics

## 1. Connect www.tezard.mn

1. Vercel › your project › **Settings › Domains** › add `www.tezard.mn`, then add `tezard.mn` and choose **Redirect to www.tezard.mn**.
2. Vercel shows the DNS records to create. Log in where you bought the domain and add them. Usually:
   - `www` → **CNAME** → `cname.vercel-dns.com`
   - `@` (tezard.mn) → **A** → `76.76.21.21`
3. Wait until Vercel shows both domains as **Valid** (minutes to a few hours). HTTPS turns on by itself.
4. Change `NEXT_PUBLIC_SITE_URL` to `https://www.tezard.mn` and redeploy.
5. Supabase › Authentication › URL Configuration › **Site URL** → `https://www.tezard.mn`.

## 2. Google

1. Go to search.google.com/search-console, add the property `https://www.tezard.mn`, and verify it with the DNS method.
2. **Sitemaps** → submit `sitemap.xml`.

Each product page already has its own title, description, share image, schema.org Product/Offer data and Mongolian/English alternates.

## 3. Emails

Order emails go through Resend.

1. resend.com › **Domains › Add** `tezard.mn`. Add the DNS records it shows (same place as step 1). Wait for **Verified**.
2. Resend › **API Keys › Create** → copy into Vercel `RESEND_API_KEY`.
3. Set `EMAIL_FROM` to e.g. `Tezard.OS <hello@tezard.mn>` and `ADMIN_NOTIFY_EMAIL` to your own email. Redeploy.
4. Send the Supabase sign-in codes through Resend too: Supabase › **Project Settings › Authentication › SMTP Settings** › enable custom SMTP:
   - Host `smtp.resend.com`, port `465`, user `resend`, password = your Resend API key
   - Sender email `hello@tezard.mn`, sender name `Tezard.OS`

## 4. Analytics (Umami)

1. cloud.umami.is › **Add website** → `www.tezard.mn`.
2. Copy the **Website ID** to `NEXT_PUBLIC_UMAMI_WEBSITE_ID`. Optionally create a share link and put it in `NEXT_PUBLIC_UMAMI_SHARE_URL` so it shows on your admin dashboard.
3. Redeploy. Umami uses no cookies, so no cookie banner is needed for it.

Events sent: `AddToCart`, `InitiateCheckout`, `Purchase`, `Lead` (free sample).

## 5. Facebook / Instagram ads (Meta Pixel)

1. business.facebook.com › **Events Manager › Connect data sources › Web › Meta Pixel**. Copy the Pixel ID (numbers only) into `NEXT_PUBLIC_META_PIXEL_ID`.
2. Optional: **Brand safety › Domains** › add `tezard.mn` › meta-tag method › copy only the `content` value into `FACEBOOK_DOMAIN_VERIFICATION`.
3. Redeploy and check with the **Meta Pixel Helper** browser extension: you should see `PageView`, `AddToCart`, `InitiateCheckout` and `Purchase` (with value in MNT).

Tip: link your Facebook ads to `https://www.tezard.mn/products/your-product?utm_source=facebook`. The orders list shows where each buyer came from.
