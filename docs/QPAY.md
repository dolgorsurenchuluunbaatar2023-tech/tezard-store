# Connecting QPay

The shop uses QPay’s merchant API v2. Buyers on a phone see a button for each bank app (Khan, Golomt, TDB, State Bank, and others); on a computer they scan the QR code.

## 1. Test first (sandbox)

QPay runs a test server at `https://merchant-sandbox.qpay.mn`. The commonly published sandbox login is below. If it doesn’t work, ask QPay for sandbox credentials.

| Vercel variable | Sandbox value |
|---|---|
| `QPAY_BASE_URL` | `https://merchant-sandbox.qpay.mn` |
| `QPAY_USERNAME` | `TEST_MERCHANT` |
| `QPAY_PASSWORD` | `123456` |
| `QPAY_INVOICE_CODE` | `TEST_INVOICE` |
| `QPAY_CALLBACK_SECRET` | any long random text (40+ letters and numbers) |

Redeploy, then add a product to the cart and go through checkout. You should see the bank buttons and a QR code. Sandbox payments can’t be completed with a real bank app; to see the success flow, mark the order paid in **Admin › Orders**.

## 2. Go live

1. Sign the merchant contract with QPay (qpay.mn › Merchant). You receive a **username**, **password** and **invoice code**.
2. Tell QPay your website address (`https://www.tezard.mn`) if they ask for it.
3. In Vercel › Settings › Environment Variables change:
   - `QPAY_BASE_URL` → `https://merchant.qpay.mn`
   - `QPAY_USERNAME`, `QPAY_PASSWORD`, `QPAY_INVOICE_CODE` → your real values
4. Make sure `NEXT_PUBLIC_SITE_URL` is your real address (QPay must be able to reach it).
5. **Redeploy** (Deployments › ⋯ › Redeploy).
6. Buy your cheapest product with your own bank app. Within a few seconds the payment page should jump to the download page, and you should get the email. Refund yourself in the QPay merchant panel if you like.

## How payment confirmation works

1. When the buyer continues from step 1, the site creates a QPay invoice for the exact order total, with a secret callback address: `https://www.tezard.mn/api/payments/qpay/callback/<QPAY_CALLBACK_SECRET>?order=TZ-1042`.
2. QPay calls that address when the buyer pays. The call only contains the invoice id and has no signature, so the site treats it as a doorbell.
3. The site then asks QPay `POST /v2/payment/check` itself. Only if QPay says the invoice is **PAID** and the paid amount equals the order total does the order become paid. If the amount differs, the order is **held** and you get an email.
4. As a backup, the buyer’s payment page also asks the site every few seconds, which runs the same check. So orders are confirmed even if a callback is lost.
5. Confirmation happens once only: duplicate callbacks don’t create duplicate downloads or emails.

Invoices that aren’t paid within 30 minutes expire; the buyer can press “Order again”.

## Troubleshooting

| Problem | Fix |
|---|---|
| “Couldn’t reach QPay” on the payment page | Check the four QPay variables and redeploy. Check Vercel › Logs for `QPay auth failed`. |
| Paid, but the page keeps waiting | Press “I’ve paid, check now”. Check `NEXT_PUBLIC_SITE_URL` is your real public address. |
| Order shows **held** | The amount paid didn’t match. Check it in the QPay merchant panel, then **Mark as paid** or refund. |
| You changed `QPAY_CALLBACK_SECRET` | Fine for new orders. Invoices created before the change won’t reach the callback, but the page polling still confirms them. |
