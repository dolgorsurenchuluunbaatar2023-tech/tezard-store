export type Category = { id: string; slug: string; name_mn: string; name_en: string; position: number }
export type Theme = { id: string; slug: string; name_mn: string; name_en: string }

export type ProductImage = {
  id: string
  product_id: string
  path: string
  kind: 'gallery' | 'inside' | 'og'
  alt_mn: string
  alt_en: string
  width: number | null
  height: number | null
  position: number
}

export type Product = {
  id: string
  slug: string
  title_mn: string
  title_en: string
  summary_mn: string
  summary_en: string
  description_mn: string
  description_en: string
  included_mn: string[]
  included_en: string[]
  price_mnt: number
  compare_at_mnt: number | null
  category_id: string | null
  age_min: number | null
  age_max: number | null
  page_count: number | null
  paper_size: string
  is_bestseller: boolean
  is_free_sample: boolean
  status: 'draft' | 'published'
  seo_title_mn: string | null
  seo_title_en: string | null
  seo_desc_mn: string | null
  seo_desc_en: string | null
  published_at: string | null
  updated_at: string
}

/** A product with everything the storefront shows. */
export type ProductFull = Product & {
  images: ProductImage[]
  category: Category | null
  themes: Theme[]
}

export type Bundle = {
  id: string
  slug: string
  title_mn: string
  title_en: string
  description_mn: string
  description_en: string
  rule: 'buy_x_pay_y' | 'fixed_price'
  buy_qty: number | null
  pay_qty: number | null
  price_mnt: number | null
  active: boolean
  product_ids: string[]
}

export type DiscountCode = {
  id: string
  code: string
  kind: 'percent' | 'fixed'
  value: number
  min_subtotal_mnt: number
  max_uses: number | null
  used_count: number
  starts_at: string | null
  ends_at: string | null
  active: boolean
}

export type Review = {
  id: string
  product_id: string
  name: string
  rating: number
  body: string
  created_at: string
}

export type OrderStatus = 'pending' | 'awaiting_transfer' | 'paid' | 'expired' | 'held' | 'refunded' | 'cancelled'

export type Order = {
  id: string
  order_no: string
  email: string
  phone: string
  user_id: string | null
  locale: 'mn' | 'en'
  subtotal_mnt: number
  discount_mnt: number
  total_mnt: number
  discount_code_id: string | null
  payment_method: 'qpay' | 'bank_transfer' | 'free' | 'stripe' | 'paypal'
  status: OrderStatus
  access_token_hash: string
  email_token_hash: string | null
  paid_at: string | null
  created_at: string
}

export type ContactSettings = {
  phone: string
  email: string
  messenger_url: string
  facebook_url: string
  instagram_url: string
  tiktok_url: string
  hours_mn: string
  hours_en: string
}

export type BankSettings = { bank_name: string; account_name: string; account_number: string; iban: string }
