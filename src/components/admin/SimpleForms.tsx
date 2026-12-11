'use client'
import { useActionState, useRef, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { saveBundle, saveDiscount, saveSettings, toggleBundle, toggleDiscount, setReviewStatus, type FormResult } from '@/lib/admin-actions'

function useSaved(state: FormResult) {
  const ref = useRef<HTMLFormElement>(null)
  const router = useRouter()
  useEffect(() => { if (state.ok) { ref.current?.reset(); router.refresh() } }, [state, router])
  return ref
}

export function BundleForm({ products }: { products: { id: string; title: string }[] }) {
  const [state, action, pending] = useActionState<FormResult, FormData>(saveBundle, {})
  const ref = useSaved(state)
  return (
    <form action={action} ref={ref} className="panel">
      <h2>New bundle</h2>
      <div className="form-grid">
        <div className="field"><label htmlFor="b-tmn">Title (Mongolian) *</label><input className="input" id="b-tmn" name="title_mn" required placeholder="3-ыг 2-ын үнээр" /></div>
        <div className="field"><label htmlFor="b-ten">Title (English) *</label><input className="input" id="b-ten" name="title_en" required placeholder="3 for the price of 2" /></div>
        <div className="field"><label htmlFor="b-slug">URL slug *</label><input className="input" id="b-slug" name="slug" required placeholder="gobi-set" /></div>
        <div className="field"><label htmlFor="b-dmn">Description (Mongolian)</label><input className="input" id="b-dmn" name="description_mn" /></div>
        <div className="field"><label htmlFor="b-den">Description (English)</label><input className="input" id="b-den" name="description_en" /></div>
      </div>
      <fieldset style={{ border: 0, padding: 0, margin: '0 0 12px' }}><legend style={{ fontWeight: 800 }}>Rule</legend>
        <div className="form-grid">
          <label className="radio-card"><input type="radio" name="rule" value="buy_x_pay_y" defaultChecked /><span>Buy <input className="input" name="buy_qty" type="number" defaultValue={3} style={{ width: 70, minHeight: 40, display: 'inline-block' }} aria-label="Buy" /> pay for <input className="input" name="pay_qty" type="number" defaultValue={2} style={{ width: 70, minHeight: 40, display: 'inline-block' }} aria-label="Pay for" /></span></label>
          <label className="radio-card"><input type="radio" name="rule" value="fixed_price" /><span>All selected products for <input className="input" name="price_mnt" type="number" placeholder="19900" style={{ width: 110, minHeight: 40, display: 'inline-block' }} aria-label="Bundle price" /> ₮</span></label>
        </div>
      </fieldset>
      <fieldset style={{ border: 0, padding: 0, margin: '0 0 12px' }}><legend style={{ fontWeight: 800 }}>Products in this bundle</legend>
        <div className="chips">{products.map((p) => <label className="chip" key={p.id}><input type="checkbox" name="product_ids" value={p.id} /><span>{p.title}</span></label>)}</div>
      </fieldset>
      {state.error && <p className="note red">{state.error}</p>}
      <button className="btn" disabled={pending}>Create bundle</button>
    </form>
  )
}

export function DiscountForm() {
  const [state, action, pending] = useActionState<FormResult, FormData>(saveDiscount, {})
  const ref = useSaved(state)
  return (
    <form action={action} ref={ref} className="panel">
      <h2>New discount code</h2>
      <div className="form-grid">
        <div className="field"><label htmlFor="d-code">Code *</label><input className="input" id="d-code" name="code" required placeholder="SUMMER20" style={{ textTransform: 'uppercase' }} /></div>
        <div className="field"><label htmlFor="d-kind">Type</label><select className="input" id="d-kind" name="kind"><option value="percent">Percent off</option><option value="fixed">Amount off (₮)</option></select></div>
        <div className="field"><label htmlFor="d-val">Value *</label><input className="input" id="d-val" name="value" type="number" required placeholder="20" /></div>
        <div className="field"><label htmlFor="d-min">Minimum order (₮)</label><input className="input" id="d-min" name="min_subtotal_mnt" type="number" defaultValue={0} /></div>
        <div className="field"><label htmlFor="d-max">Max uses (empty = unlimited)</label><input className="input" id="d-max" name="max_uses" type="number" /></div>
        <div className="field"><label htmlFor="d-s">Starts</label><input className="input" id="d-s" name="starts_at" type="date" /></div>
        <div className="field"><label htmlFor="d-e">Ends</label><input className="input" id="d-e" name="ends_at" type="date" /></div>
      </div>
      {state.error && <p className="note red">{state.error}</p>}
      <button className="btn" disabled={pending}>Create code</button>
    </form>
  )
}

export function Toggle({ id, active, kind }: { id: string; active: boolean; kind: 'bundle' | 'discount' }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <button className="btn ghost small" disabled={pending} onClick={() => start(async () => {
      await (kind === 'bundle' ? toggleBundle(id, !active) : toggleDiscount(id, !active)); router.refresh()
    })}>{active ? 'Turn off' : 'Turn on'}</button>
  )
}

export function ReviewButtons({ id }: { id: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <span style={{ display: 'inline-flex', gap: 6 }}>
      <button className="btn small" disabled={pending} onClick={() => start(async () => { await setReviewStatus(id, 'approved'); router.refresh() })}>Approve</button>
      <button className="btn ghost small" disabled={pending} onClick={() => start(async () => { await setReviewStatus(id, 'hidden'); router.refresh() })}>Hide</button>
    </span>
  )
}

export function SettingsForm({ k, title, fields, values }: { k: string; title: string; fields: [string, string][]; values: Record<string, string> }) {
  const [state, action, pending] = useActionState<FormResult, FormData>(saveSettings, {})
  return (
    <form action={action} className="panel">
      <h2>{title}</h2>
      <input type="hidden" name="key" value={k} />
      <div className="form-grid">
        {fields.map(([name, label]) => (
          <div className="field" key={name}><label htmlFor={`${k}-${name}`}>{label}</label><input className="input" id={`${k}-${name}`} name={`v_${name}`} defaultValue={values[name] ?? ''} /></div>
        ))}
      </div>
      {state.error && <p className="note red">{state.error}</p>}
      {state.ok && <p className="note blue">Saved ✓</p>}
      <button className="btn" disabled={pending}>Save</button>
    </form>
  )
}
