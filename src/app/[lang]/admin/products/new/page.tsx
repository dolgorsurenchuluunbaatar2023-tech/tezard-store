import { requireAdmin } from '@/lib/admin'
import { ProductForm } from '@/components/admin/ProductForm'
import type { Category, Theme } from '@/lib/types'

export default async function NewProduct() {
  const { db } = await requireAdmin()
  const [{ data: categories }, { data: themes }] = await Promise.all([db.from('categories').select('*').order('position'), db.from('themes').select('*').order('name_mn')])
  return (
    <>
      <h1>Add product</h1>
      <p className="muted">Step 1: fill in the details and create it as a draft. Step 2: upload the PDF and photos. Step 3: set status to Published.</p>
      <ProductForm categories={(categories ?? []) as Category[]} themes={(themes ?? []) as Theme[]} themeIds={[]} />
    </>
  )
}
