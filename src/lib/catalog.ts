import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { publicClient } from './supabase/public'
import { hasSupabase } from './env'
import * as demo from './demo-data'
import type { BankSettings, Bundle, Category, ContactSettings, ProductFull, Review, Theme } from './types'

/**
 * Cached, public catalog reads. Everything here is the same for every visitor,
 * so it is prerendered and refreshed when the admin saves a change (tag 'catalog').
 */

const PRODUCT_SELECT =
  '*, images:product_images(*), category:categories(*), product_themes(theme:themes(*))'

type RawProduct = Omit<ProductFull, 'themes'> & { product_themes: { theme: Theme }[] }

function shape(p: RawProduct): ProductFull {
  const { product_themes, ...rest } = p
  return {
    ...rest,
    images: [...(rest.images ?? [])].sort((a, b) => a.position - b.position),
    themes: (product_themes ?? []).map((t) => t.theme).filter(Boolean),
  }
}

export async function getProducts(): Promise<ProductFull[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('catalog')
  if (!hasSupabase()) return demo.demoProducts
  const { data, error } = await publicClient()
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
  if (error) throw error
  return (data as unknown as RawProduct[]).map(shape)
}

/** Products for sale (excludes the free sample). */
export async function getSellableProducts() {
  return (await getProducts()).filter((p) => !p.is_free_sample)
}

export async function getProduct(slug: string): Promise<ProductFull | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null
}

export async function getFreeSample(): Promise<ProductFull | null> {
  return (await getProducts()).find((p) => p.is_free_sample) ?? null
}

export async function getCategories(): Promise<Category[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('catalog')
  if (!hasSupabase()) return demo.demoCategories
  const { data, error } = await publicClient().from('categories').select('*').order('position')
  if (error) throw error
  return data as Category[]
}

export async function getThemes(): Promise<Theme[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('catalog')
  if (!hasSupabase()) return demo.demoThemes
  const { data, error } = await publicClient().from('themes').select('*').order('name_mn')
  if (error) throw error
  return data as Theme[]
}

export async function getBundles(): Promise<Bundle[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('catalog')
  if (!hasSupabase()) return demo.demoBundles
  const { data, error } = await publicClient()
    .from('bundles')
    .select('*, bundle_items(product_id)')
    .eq('active', true)
    .order('created_at')
  if (error) throw error
  return (data as (Omit<Bundle, 'product_ids'> & { bundle_items: { product_id: string }[] })[]).map(
    ({ bundle_items, ...b }) => ({ ...b, product_ids: bundle_items.map((i) => i.product_id) }),
  )
}

export async function getBundle(slug: string) {
  return (await getBundles()).find((b) => b.slug === slug) ?? null
}

export async function getReviews(productId: string): Promise<Review[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('catalog', `reviews-${productId}`)
  if (!hasSupabase()) return demo.demoReviews
  const { data, error } = await publicClient()
    .from('reviews')
    .select('id, product_id, name, rating, body, created_at')
    .eq('product_id', productId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(30)
  if (error) throw error
  return data as Review[]
}

async function getSetting<T>(key: string, fallback: T): Promise<T> {
  'use cache'
  cacheLife('hours')
  cacheTag('settings')
  if (!hasSupabase()) return fallback
  const { data } = await publicClient().from('store_settings').select('value').eq('key', key).maybeSingle()
  return { ...fallback, ...((data?.value as T) ?? {}) }
}

export const getContact = () => getSetting<ContactSettings>('public.contact', demo.demoContact)
export const getBank = () => getSetting<BankSettings>('public.bank', demo.demoBank)
