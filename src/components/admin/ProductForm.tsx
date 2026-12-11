'use client'
import { useActionState } from 'react'
import { saveProduct, type FormResult } from '@/lib/admin-actions'
import type { Category, Product, Theme } from '@/lib/types'

type Props = { product?: Product; categories: Category[]; themes: Theme[]; themeIds: string[] }

const F = ({ label, name, def, hint, type = 'text', req, area }: { label: string; name: string; def?: string | number | null; hint?: string; type?: string; req?: boolean; area?: boolean }) => (
  <div className="field">
    <label htmlFor={name}>{label}{req ? ' *' : ''}</label>
    {area
      ? <textarea className="input" id={name} name={name} defaultValue={def ?? ''} required={req} />
      : <input className="input" id={name} name={name} type={type} defaultValue={def ?? ''} required={req} inputMode={type === 'number' ? 'numeric' : undefined} />}
    {hint && <span className="hint">{hint}</span>}
  </div>
)

export function ProductForm({ product: p, categories, themes, themeIds }: Props) {
  const [state, action, pending] = useActionState<FormResult, FormData>(saveProduct, {})
  return (
    <form action={action} className="panel">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="form-grid">
        <F label="Title (Mongolian)" name="title_mn" def={p?.title_mn} req />
        <F label="Title (English)" name="title_en" def={p?.title_en} req />
      </div>
      <F label="URL slug" name="slug" def={p?.slug} req hint="Latin letters, numbers and dashes, e.g. nuuts-uut-goviin-naizuud-2. Becomes /products/your-slug" />
      <div className="form-grid">
        <F label="Price (₮)" name="price_mnt" type="number" def={p?.price_mnt} req hint="Whole tögrög, e.g. 9900" />
        <F label="Old price (₮, optional)" name="compare_at_mnt" type="number" def={p?.compare_at_mnt} hint="Shows as crossed out" />
        <div className="field"><label htmlFor="category_id">Category</label>
          <select className="input" id="category_id" name="category_id" defaultValue={p?.category_id ?? ''}>
            <option value="">—</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name_mn} / {c.name_en}</option>)}
          </select></div>
        <F label="Age from" name="age_min" type="number" def={p?.age_min} />
        <F label="Age to" name="age_max" type="number" def={p?.age_max} />
        <F label="Page count" name="page_count" type="number" def={p?.page_count} />
        <F label="Paper size" name="paper_size" def={p?.paper_size ?? 'A4'} />
      </div>
      <fieldset style={{ border: 0, padding: 0, margin: '0 0 14px' }}><legend style={{ fontWeight: 800 }}>Themes</legend>
        <div className="chips">{themes.map((t) => (
          <label className="chip" key={t.id}><input type="checkbox" name="theme_ids" value={t.id} defaultChecked={themeIds.includes(t.id)} /><span>{t.name_mn}</span></label>
        ))}</div>
      </fieldset>
      <div className="form-grid">
        <F label="Short summary (Mongolian)" name="summary_mn" def={p?.summary_mn} area hint="One or two sentences. Shown under the title and used for Google if SEO text is empty." />
        <F label="Short summary (English)" name="summary_en" def={p?.summary_en} area />
        <F label="Description (Mongolian)" name="description_mn" def={p?.description_mn} area />
        <F label="Description (English)" name="description_en" def={p?.description_en} area />
        <F label="What’s included (Mongolian, one per line)" name="included_mn" def={p?.included_mn.join('\n')} area />
        <F label="What’s included (English, one per line)" name="included_en" def={p?.included_en.join('\n')} area />
      </div>
      <details style={{ margin: '6px 0 14px' }}><summary style={{ fontWeight: 800, cursor: 'pointer' }}>Google / Facebook text (optional)</summary>
        <div className="form-grid" style={{ marginTop: 10 }}>
          <F label="SEO title (Mongolian)" name="seo_title_mn" def={p?.seo_title_mn} hint="Up to ~60 characters" />
          <F label="SEO title (English)" name="seo_title_en" def={p?.seo_title_en} />
          <F label="SEO description (Mongolian)" name="seo_desc_mn" def={p?.seo_desc_mn} area hint="Up to ~155 characters" />
          <F label="SEO description (English)" name="seo_desc_en" def={p?.seo_desc_en} area />
        </div>
      </details>
      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 14 }}>
        <label className="check"><input type="checkbox" name="is_bestseller" defaultChecked={p?.is_bestseller} /><span>Bestseller (shown on home page)</span></label>
        <label className="check"><input type="checkbox" name="is_free_sample" defaultChecked={p?.is_free_sample} /><span>This is the free sample</span></label>
      </div>
      <div className="field" style={{ maxWidth: 260 }}><label htmlFor="status">Status</label>
        <select className="input" id="status" name="status" defaultValue={p?.status ?? 'draft'}><option value="draft">Draft (hidden)</option><option value="published">Published (live)</option></select></div>
      {state.error && <p className="note red" role="alert">{state.error}</p>}
      {state.ok && <p className="note blue" role="status">Saved ✓ The store updates within a few seconds.</p>}
      <button className="btn" disabled={pending}>{pending ? 'Saving…' : p ? 'Save changes' : 'Create product'}</button>
    </form>
  )
}
