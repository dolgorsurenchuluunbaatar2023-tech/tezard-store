import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin'
import { deleteProduct } from '@/lib/admin-actions'
import { ProductForm } from '@/components/admin/ProductForm'
import { MediaManager } from '@/components/admin/MediaManager'
import type { Category, Product, ProductImage, Theme } from '@/lib/types'

export default async function EditProduct({ params, searchParams }: PageProps<'/[lang]/admin/products/[id]'>) {
  const { id } = await params
  const sp = await searchParams
  const { db } = await requireAdmin()
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const [{ data: p }, { data: categories }, { data: themes }, { data: pt }, { data: images }, { data: files }] = await Promise.all([
    db.from('products').select('*').eq('id', id).maybeSingle(),
    db.from('categories').select('*').order('position'),
    db.from('themes').select('*').order('name_mn'),
    db.from('product_themes').select('theme_id').eq('product_id', id),
    db.from('product_images').select('*').eq('product_id', id),
    db.from('product_files').select('id, file_name, size_bytes, created_at').eq('product_id', id).order('created_at'),
  ])
  if (!p) notFound()
  return (
    <>
      <div className="toolbar">
        <h1 style={{ margin: 0, flex: 1 }}>{p.title_mn}</h1>
        {p.status === 'published' && <Link className="btn ghost small" href={`/products/${p.slug}`} target="_blank">View in store ↗</Link>}
      </div>
      {sp.created && <p className="note blue">Created ✓ Now upload the PDF and photos below, then set status to Published.</p>}
      <MediaManager productId={p.id} images={(images ?? []) as ProductImage[]} files={files ?? []} />
      <ProductForm product={p as Product} categories={(categories ?? []) as Category[]} themes={(themes ?? []) as Theme[]} themeIds={(pt ?? []).map((x) => x.theme_id)} />
      <form action={deleteProduct.bind(null, p.id)} style={{ marginTop: 24 }}>
        <button className="btn ghost small" style={{ color: 'var(--red)' }}>Delete product</button>
        <span className="small muted"> Products that were already sold are unpublished instead, so buyers keep their downloads.</span>
      </form>
    </>
  )
}
