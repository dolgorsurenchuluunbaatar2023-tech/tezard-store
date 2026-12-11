import type { Order } from '../types'

/** What the payment page shows the buyer after a payment is started. */
export type PaymentStart =
  | { kind: 'qr'; providerRef: string; qrImage: string; qrText: string; shortUrl?: string; deeplinks: { name: string; description: string; logo: string; link: string }[] }
  | { kind: 'redirect'; providerRef: string; url: string }
  | { kind: 'manual'; providerRef: null }

export type PaymentCheck = { status: 'pending' | 'paid' | 'failed'; paidAmount?: number; raw?: unknown }

/**
 * Every payment method implements this. Checkout only calls createPayment;
 * all confirmations end in markOrderPaid() (lib/orders.ts).
 * To add Stripe/PayPal later: create lib/payments/stripe.ts implementing this, and register it.
 */
export interface PaymentProvider {
  id: 'qpay' | 'bank_transfer' | 'stripe' | 'paypal'
  currencies: ('MNT' | 'USD')[]
  createPayment(order: Order, opts: { description: string }): Promise<PaymentStart>
  /** Asks the provider directly whether the payment went through. Never trusts the browser. */
  checkStatus(providerRef: string): Promise<PaymentCheck>
  /** Optional: cancel an unpaid payment (e.g. when the buyer switches method). */
  cancel?(providerRef: string): Promise<void>
}
