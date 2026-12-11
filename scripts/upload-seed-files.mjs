// Uploads simple demo PDFs for the 4 seeded products to the private 'product-files' bucket,
// so you can test a full purchase before uploading your real files.
// Usage:  npm run seed:files   (reads .env.local)
import { readFileSync, existsSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '')
  }
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) { console.error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.'); process.exit(1) }

/** Builds a tiny valid one-page A4 PDF with a few lines of text. */
function pdf(lines) {
  const text = lines.map((l, i) => `BT /F1 ${i === 0 ? 28 : 14} Tf 60 ${770 - i * 34} Td (${l.replace(/[()\\]/g, '')}) Tj ET`).join('\n')
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let out = '%PDF-1.4\n'
  const offsets = []
  objs.forEach((o, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n` })
  const xref = out.length
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return Buffer.from(out, 'latin1')
}

const files = [
  ['seed/goviin-naizuud-1.pdf', 'Tezard.OS - Gobi Friends #1'],
  ['seed/dalain-amitad.pdf', 'Tezard.OS - Ocean Friends'],
  ['seed/mongol-ulger.pdf', 'Tezard.OS - Mongolian Tales'],
  ['seed/unegui-deej-temee.pdf', 'Tezard.OS - Free sample: Camel'],
]
const db = createClient(url, key, { auth: { persistSession: false } })
for (const [path, title] of files) {
  const body = pdf([title, 'DEMO FILE - replace it with your real PDF in Admin > Products.', 'Print at 100% / Actual size on A4 paper.'])
  const { error } = await db.storage.from('product-files').upload(path, body, { contentType: 'application/pdf', upsert: true })
  console.log(error ? `✗ ${path}: ${error.message}` : `✓ ${path}`)
}
