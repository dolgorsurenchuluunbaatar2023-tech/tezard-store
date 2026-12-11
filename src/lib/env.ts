import 'server-only'

/** Reads a required server-side secret. Never import this file from a client component. */
function required(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`Missing environment variable ${name}. See .env.example`)
  return v
}

export const env = {
  supabaseUrl: () => required('NEXT_PUBLIC_SUPABASE_URL'),
  supabaseAnonKey: () => required('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
  supabaseServiceKey: () => required('SUPABASE_SERVICE_ROLE_KEY'),
  siteUrl: () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  qpay: () => ({
    baseUrl: (process.env.QPAY_BASE_URL || 'https://merchant-sandbox.qpay.mn').replace(/\/$/, ''),
    username: required('QPAY_USERNAME'),
    password: required('QPAY_PASSWORD'),
    invoiceCode: required('QPAY_INVOICE_CODE'),
    callbackSecret: required('QPAY_CALLBACK_SECRET'),
  }),
  resendKey: () => process.env.RESEND_API_KEY || '',
  emailFrom: () => process.env.EMAIL_FROM || 'Tezard.OS <onboarding@resend.dev>',
  adminEmail: () => process.env.ADMIN_NOTIFY_EMAIL || '',
  hashSalt: () => required('HASH_SALT'),
}

/** True when Supabase is configured. Without it the storefront shows built-in demo data. */
export const hasSupabase = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
