'use client'
import Image from 'next/image'
import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { addFile, addImage, createUploadUrl, deleteFile, deleteImage, updateImage } from '@/lib/admin-actions'
import { mediaUrl } from '@/lib/media'
import type { ProductImage } from '@/lib/types'

type FileRow = { id: string; file_name: string; size_bytes: number | null; created_at: string }

const browserClient = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

async function upload(kind: 'image' | 'file', productId: string, file: File) {
  const u = await createUploadUrl(kind, productId, file.name)
  if (!u.ok) throw new Error(u.error)
  const { error } = await browserClient().storage.from(u.bucket).uploadToSignedUrl(u.path, u.token, file, { contentType: file.type || undefined })
  if (error) throw new Error(error.message)
  return u.path
}

export function MediaManager({ productId, images, files }: { productId: string; images: ProductImage[]; files: FileRow[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [, start] = useTransition()
  const kindRef = useRef<HTMLSelectElement>(null)

  const onImages = async (list: FileList | null) => {
    if (!list?.length) return
    setErr('')
    for (const f of Array.from(list)) {
      if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) { setErr(`${f.name}: use JPG, PNG or WebP`); continue }
      if (f.size > 8 * 1024 * 1024) { setErr(`${f.name}: keep photos under 8 MB`); continue }
      setBusy(`Uploading ${f.name}…`)
      try {
        const bmp = await createImageBitmap(f).catch(() => null)
        const path = await upload('image', productId, f)
        const base = f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')
        await addImage({ productId, path, kind: (kindRef.current?.value as 'gallery' | 'inside' | 'og') || 'gallery', alt_mn: base, alt_en: base, width: bmp?.width, height: bmp?.height })
      } catch (e) { setErr(String((e as Error).message)) }
    }
    setBusy('')
    router.refresh()
  }

  const onPdf = async (list: FileList | null) => {
    const f = list?.[0]
    if (!f) return
    if (f.type !== 'application/pdf') { setErr('Upload a PDF file'); return }
    setErr(''); setBusy(`Uploading ${f.name} (${(f.size / 1024 / 1024).toFixed(1)} MB)…`)
    try {
      const path = await upload('file', productId, f)
      const r = await addFile({ productId, path, fileName: f.name, size: f.size })
      if (!r.ok) setErr(r.error ?? 'Failed')
    } catch (e) { setErr(String((e as Error).message)) }
    setBusy('')
    router.refresh()
  }

  const groups = (['gallery', 'inside', 'og'] as const).map((k) => [k, images.filter((i) => i.kind === k).sort((a, b) => a.position - b.position)] as const)

  return (
    <section className="panel">
      <h2>Photos and files</h2>
      {busy && <p className="note blue" role="status">{busy}</p>}
      {err && <p className="note red" role="alert">{err}</p>}

      <h3>PDF files buyers download <span className="small muted">(private: never public)</span></h3>
      {files.length === 0 && <p className="note red">No PDF yet. Buyers would get nothing: upload one before publishing.</p>}
      {files.map((f) => (
        <div className="file" key={f.id}>
          <div className="ic">PDF</div>
          <div className="nm">{f.file_name}<small>{f.size_bytes ? `${(f.size_bytes / 1024 / 1024).toFixed(1)} MB` : ''}</small></div>
          <button className="btn ghost small" onClick={() => start(async () => { const r = await deleteFile(f.id); if (!r.ok) setErr(r.error ?? ''); router.refresh() })}>Delete</button>
        </div>
      ))}
      <label className="btn blue small" style={{ marginTop: 10 }}>Upload PDF<input type="file" accept="application/pdf" hidden onChange={(e) => onPdf(e.target.files)} /></label>

      <h3 style={{ marginTop: 22 }}>Images</h3>
      <p className="small muted">Gallery = product photos and mockups (square works best, 1200×1200). Look inside = 3–4 sample pages. Share image = what Facebook shows (1200×630).</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
        <select className="input" ref={kindRef} style={{ width: 'auto' }} aria-label="Image type">
          <option value="gallery">Gallery photo</option><option value="inside">Look inside page</option><option value="og">Share image (Facebook)</option>
        </select>
        <label className="btn blue small">Upload images<input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => onImages(e.target.files)} /></label>
      </div>
      {groups.map(([k, list]) => list.length > 0 && (
        <div key={k} style={{ marginBottom: 14 }}>
          <b className="small">{k === 'gallery' ? 'Gallery' : k === 'inside' ? 'Look inside' : 'Share image'}</b>
          <div className="thumbs-admin">
            {list.map((im, idx) => (
              <figure key={im.id}>
                <Image src={mediaUrl(im.path)} alt={im.alt_en} width={110} height={110} />
                <input className="input" style={{ minHeight: 34, fontSize: 13, padding: '4px 6px', marginTop: 4 }} defaultValue={im.alt_mn} aria-label="Alt text (Mongolian)"
                  onBlur={(e) => e.target.value !== im.alt_mn && start(() => updateImage(im.id, { alt_mn: e.target.value }))} />
                <input className="input" style={{ minHeight: 34, fontSize: 13, padding: '4px 6px', marginTop: 4 }} defaultValue={im.alt_en} aria-label="Alt text (English)"
                  onBlur={(e) => e.target.value !== im.alt_en && start(() => updateImage(im.id, { alt_en: e.target.value }))} />
                <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                  {idx > 0 && <button className="linkbtn" style={{ minHeight: 30, padding: 0 }} onClick={() => start(async () => { await updateImage(im.id, { position: list[idx - 1].position - 1 }); router.refresh() })}>← first</button>}
                  <button className="linkbtn" style={{ minHeight: 30, padding: 0, color: 'var(--red)' }} onClick={() => start(async () => { await deleteImage(im.id); router.refresh() })}>Delete</button>
                </div>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
