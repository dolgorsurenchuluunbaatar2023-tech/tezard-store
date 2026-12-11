'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import { revalidatePath, updateTag } from 'next/cache'
import { requireAdmin } from './admin'
import { markOrderPaid, sendDownloadEmail } from './orders'

const refreshCatalog = () => { updateTag('catalog'); revalidatePath('/', 'layout') }
const lines = (v: FormDataEntryValue | null) => String(v ?? '').split('\n').map((s) => s.trim()).filter(Boolean)
const num = (v: FormDataEntryValue | null) => (v === null || String(v).trim() === '' ? null : Number(v))
const str = (v: FormDataEntryValue | null) => String(v ?? '').trim()

export type FormResult = { ok?: boolean; error?: string }

// ───────────────────────── Products ─────────────────────────
const ProductSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Slug: lowercase latin letters, numbers and dashes only'),
  title_mn: z.string().min(1), title_en: z.string().min(1),
  summary_mn: z.string(), summary_en: z.string(), description_mn: z.string(), description_en: z.string(),
  included_mn: z.array(z.string()), included_en: z.array(z.string()),
  price_mnt: z.number().int().min(0), compare_at_mnt: z.number().int().positive().nullable(),
  category_id: z.string().uuid().nullable(), age_min: z.number().int().min(0).max(18).nullable(), age_max: z.number().int().min(0).max(99).nullable(),
  page_count: z.number().int().positive().nullable(), paper_size: z.string().min(1),
  is_bestseller: z.boolean(), is_free_sample: z.boolean(), status: z.enum(['draft', 'published']),
  seo_title_mn: z.string().nullable(), seo_title_en: z.string().nullable(), seo_desc_mn: z.string().nullable(), seo_desc_en: z.string().nullable(),
})

export async function saveProduct(_prev: FormResult, form: FormData): Promise<FormResult> {
  const { db } = await requireAdmin()
  const id = str(form.get('id')) || null
  const parsed = ProductSchema.safeParse({
    slug: str(form.get('slug')).toLowerCase(),
    title_mn: str(form.get('title_mn')), title_en: str(form.get('title_en')),
    summary_mn: str(form.get('summary_mn')), summary_en: str(form.get('summary_en')),
    description_mn: str(form.get('description_mn')), description_en: str(form.get('description_en')),
    included_mn: lines(form.get('included_mn')), included_en: lines(form.get('included_en')),
    price_mnt: Number(form.get('price_mnt')), compare_at_mnt: num(form.get('compare_at_mnt')),
    category_id: str(form.get('category_id')) || null, age_min: num(form.get('age_min')), age_max: num(form.get('age_max')),
    page_count: num(form.get('page_count')), paper_size: str(form.get('paper_size')) || 'A4',
    is_bestseller: form.get('is_bestseller') === 'on', is_free_sample: form.get('is_free_sample') === 'on',
    status: form.get('status') === 'published' ? 'published' : 'draft',
    seo_title_mn: str(form.get('seo_title_mn')) || null, seo_title_en: str(form.get('seo_title_en')) || null,
    seo_desc_mn: str(form.get('seo_desc_mn')) || null, seo_desc_en: str(form.get('seo_desc_en')) || null,
  })
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') }
  const row = { ...parsed.data }
  const themeIds = form.getAll('theme_ids').map(String)

  let productId = id
  if (id) {
    const { data: cur } = await db.from('products').select('published_at').eq('id', id).single()
    const { error } = await db.from('products').update({
      ...row, published_at: row.status === 'published' ? cur?.published_at ?? new Date().toISOString() : cur?.published_at ?? null,
    }).eq('id', id)
    if (error) return { error: error.message.includes('duplicate') ? 'That slug is already used.' : error.message }
  } else {
    const { data, error } = await db.from('products').insert({ ...row, published_at: row.status === 'published' ? new Date().toISOString() : null }).select('id').single()
    if (error) return { error: error.message.includes('duplicate') ? 'That slug is already used.' : error.message }
    productId = data.id
  }
  await db.from('product_themes').delete().eq('product_id', productId!)
  if (themeIds.length) await db.from('product_themes').insert(themeIds.map((theme_id) => ({ product_id: productId, theme_id })))
  refreshCatalog()
  if (!id) redirect(`/admin/products/${productId}?created=1`)
  return { ok: true }
}

export async function deleteProduct(id: string) {
  const { db } = await requireAdmin()
  const { count } = await db.from('order_items').select('id', { count: 'exact', head: true }).eq('product_id', id)
  if (count) {
    // keep sold products for buyers' libraries: unpublish instead
    await db.from('products').update({ status: 'draft' }).eq('id', id)
  } else {
    const { data: files } = await db.from('product_files').select('storage_path').eq('product_id', id)
    if (files?.length) await db.storage.from('product-files').remove(files.map((f) => f.storage_path))
    await db.from('products').delete().eq('id', id)
  }
  refreshCatalog()
  redirect('/admin/products')
}

/** Signed upload URL so big PDFs go straight from the browser to Supabase Storage (no server size limit). */
export async function createUploadUrl(kind: 'image' | 'file', productId: string, fileName: string) {
  const { db } = await requireAdmin()
  const safe = fileName.normalize('NFKD').replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').slice(-80)
  const path = `${productId}/${Date.now()}-${safe}`
  const bucket = kind === 'image' ? 'product-media' : 'product-files'
  const { data, error } = await db.storage.from(bucket).createSignedUploadUrl(path)
  if (error) return { ok: false as const, error: error.message }
  return { ok: true as const, bucket, path, token: data.token }
}

export async function addImage(input: { productId: string; path: string; kind: 'gallery' | 'inside' | 'og'; alt_mn: string; alt_en: string; width?: number; height?: number }) {
  const { db } = await requireAdmin()
  const { count } = await db.from('product_images').select('id', { count: 'exact', head: true }).eq('product_id', input.productId).eq('kind', input.kind)
  const { error } = await db.from('product_images').insert({
    product_id: input.productId, path: input.path, kind: input.kind, alt_mn: input.alt_mn, alt_en: input.alt_en,
    width: input.width ?? null, height: input.height ?? null, position: count ?? 0,
  })
  refreshCatalog()
  return { ok: !error, error: error?.message }
}

export async function updateImage(id: string, patch: { alt_mn?: string; alt_en?: string; position?: number; kind?: 'gallery' | 'inside' | 'og' }) {
  const { db } = await requireAdmin()
  await db.from('product_images').update(patch).eq('id', id)
  refreshCatalog()
}

export async function deleteImage(id: string) {
  const { db } = await requireAdmin()
  const { data } = await db.from('product_images').delete().eq('id', id).select('path').single()
  if (data?.path && !data.path.startsWith('/')) await db.storage.from('product-media').remove([data.path])
  refreshCatalog()
}

export async function addFile(input: { productId: string; path: string; fileName: string; size: number }) {
  const { db } = await requireAdmin()
  const { error } = await db.from('product_files').insert({ product_id: input.productId, storage_path: input.path, file_name: input.fileName, size_bytes: input.size })
  return { ok: !error, error: error?.message }
}

export async function deleteFile(id: string) {
  const { db } = await requireAdmin()
  const { count } = await db.from('download_grants').select('id', { count: 'exact', head: true }).eq('product_file_id', id)
  if (count) return { ok: false, error: 'Buyers already have this file. Upload the new version first, then delete this one only if you must.' }
  const { data } = await db.from('product_files').delete().eq('id', id).select('storage_path').single()
  if (data) await db.storage.from('product-files').remove([data.storage_path])
  return { ok: true }
}

// ───────────────────────── Bundles & discount codes ─────────────────────────
export async function saveBundle(_prev: FormResult, form: FormData): Promise<FormResult> {
  const { db } = await requireAdmin()
  const rule = form.get('rule') === 'fixed_price' ? 'fixed_price' : 'buy_x_pay_y'
  const row = {
    slug: str(form.get('slug')).toLowerCase(), title_mn: str(form.get('title_mn')), title_en: str(form.get('title_en')),
    description_mn: str(form.get('description_mn')), description_en: str(form.get('description_en')), rule,
    buy_qty: rule === 'buy_x_pay_y' ? num(form.get('buy_qty')) : null, pay_qty: rule === 'buy_x_pay_y' ? num(form.get('pay_qty')) : null,
    price_mnt: rule === 'fixed_price' ? num(form.get('price_mnt')) : null, active: true,
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug) || !row.title_mn || !row.title_en) return { error: 'Slug and both titles are required.' }
  const ids = form.getAll('product_ids').map(String)
  if (ids.length === 0) return { error: 'Pick at least one product.' }
  const { data, error } = await db.from('bundles').insert(row).select('id').single()
  if (error) return { error: error.message }
  await db.from('bundle_items').insert(ids.map((product_id) => ({ bundle_id: data.id, product_id })))
  refreshCatalog()
  return { ok: true }
}

export async function toggleBundle(id: string, active: boolean) {
  const { db } = await requireAdmin()
  await db.from('bundles').update({ active }).eq('id', id)
  refreshCatalog()
}

export async function saveDiscount(_prev: FormResult, form: FormData): Promise<FormResult> {
  const { db } = await requireAdmin()
  const row = {
    code: str(form.get('code')).toUpperCase().replace(/\s+/g, ''), kind: form.get('kind') === 'fixed' ? 'fixed' : 'percent',
    value: Number(form.get('value')), min_subtotal_mnt: Number(form.get('min_subtotal_mnt') || 0), max_uses: num(form.get('max_uses')),
    starts_at: str(form.get('starts_at')) || null, ends_at: str(form.get('ends_at')) || null, active: true,
  }
  if (!/^[A-Z0-9_-]{3,40}$/.test(row.code)) return { error: 'Code: 3–40 letters or numbers.' }
  if (!(row.value > 0) || (row.kind === 'percent' && row.value > 100)) return { error: 'Value must be 1–100 for percent, or a positive amount.' }
  const { error } = await db.from('discount_codes').insert(row)
  if (error) return { error: error.message.includes('duplicate') ? 'That code already exists.' : error.message }
  revalidatePath('/admin/discounts')
  return { ok: true }
}

export async function toggleDiscount(id: string, active: boolean) {
  const { db } = await requireAdmin()
  await db.from('discount_codes').update({ active }).eq('id', id)
  revalidatePath('/admin/discounts')
}

// ───────────────────────── Orders ─────────────────────────
export async function adminMarkPaid(orderId: string) {
  const { user, db } = await requireAdmin()
  const { data: o } = await db.from('orders').select('total_mnt').eq('id', orderId).single()
  if (!o) return { ok: false, result: 'not_found' }
  // ensure a payment row exists for the audit trail
  const { count } = await db.from('payments').select('id', { count: 'exact', head: true }).eq('order_id', orderId).eq('status', 'pending')
  if (!count) await db.from('payments').insert({ order_id: orderId, provider: 'bank_transfer', amount_mnt: o.total_mnt })
  const result = await markOrderPaid(orderId, o.total_mnt, user.email ?? 'admin', null)
  revalidatePath(`/admin/orders/${orderId}`)
  return { ok: result === 'paid' || result === 'already_paid', result }
}

export async function adminResendLink(orderId: string) {
  const { db } = await requireAdmin()
  const { data: o } = await db.from('orders').select('status').eq('id', orderId).single()
  if (o?.status !== 'paid') return { ok: false }
  await sendDownloadEmail(orderId, { refreshGrants: true })
  revalidatePath(`/admin/orders/${orderId}`)
  return { ok: true }
}

export async function adminSetOrderStatus(orderId: string, status: 'cancelled' | 'refunded') {
  const { db } = await requireAdmin()
  await db.from('orders').update({ status }).eq('id', orderId)
  if (status === 'refunded') {
    // stop further downloads
    const { data: items } = await db.from('order_items').select('id').eq('order_id', orderId)
    if (items?.length) await db.from('download_grants').update({ expires_at: new Date().toISOString() }).in('order_item_id', items.map((i) => i.id))
  }
  revalidatePath(`/admin/orders/${orderId}`)
}

// ───────────────────────── Reviews & settings ─────────────────────────
export async function setReviewStatus(id: string, status: 'approved' | 'hidden') {
  const { db } = await requireAdmin()
  const { data } = await db.from('reviews').update({ status }).eq('id', id).select('product_id').single()
  if (data) updateTag(`reviews-${data.product_id}`)
  refreshCatalog()
}

export async function saveSettings(_prev: FormResult, form: FormData): Promise<FormResult> {
  const { db } = await requireAdmin()
  const key = str(form.get('key'))
  if (!['public.contact', 'public.bank'].includes(key)) return { error: 'Unknown settings group' }
  const value: Record<string, string> = {}
  for (const [k, v] of form.entries()) if (k.startsWith('v_')) value[k.slice(2)] = String(v).trim()
  const { error } = await db.from('store_settings').upsert({ key, value, updated_at: new Date().toISOString() })
  if (error) return { error: error.message }
  updateTag('settings')
  return { ok: true }
}
