import 'server-only'
import { Resend } from 'resend'
import { env } from './env'
import { formatMNT } from './format'
import type { Locale } from './i18n/config'
import { localePath } from './i18n/config'

type Line = { title: string; lineTotal: number }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function layout(body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f8f0e1;font-family:Arial,Helvetica,sans-serif;color:#1b2240">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" style="max-width:520px;background:#fffaf0;border-radius:18px;overflow:hidden">
<tr><td style="background:#123f97;color:#fbf3e3;padding:18px 24px;font-size:22px;font-weight:bold">Tezard.OS</td></tr>
<tr><td style="padding:24px;font-size:16px;line-height:1.55">${body}</td></tr>
</table></td></tr></table></body></html>`
}

const button = (href: string, label: string) =>
  `<p style="margin:22px 0"><a href="${href}" style="background:#c3272c;color:#fff;text-decoration:none;font-weight:bold;padding:14px 22px;border-radius:14px;display:inline-block">${esc(label)}</a></p>`

async function send(to: string, subject: string, html: string) {
  const key = env.resendKey()
  if (!key) {
    console.warn(`[email] RESEND_API_KEY missing, not sending "${subject}" to ${to}`)
    return
  }
  const resend = new Resend(key)
  const { error } = await resend.emails.send({ from: env.emailFrom(), to, subject, html })
  if (error) console.error('[email] send failed', error)
}

export async function sendOrderPaidEmail(opts: {
  to: string; locale: Locale; orderNo: string; token: string | null; lines: Line[]; total: number
}) {
  const mn = opts.locale === 'mn'
  const site = env.siteUrl()
  const link = opts.token
    ? `${site}${localePath(opts.locale, `/orders/${opts.orderNo}`)}?t=${encodeURIComponent(opts.token)}`
    : `${site}${localePath(opts.locale, '/account/downloads')}`
  const rows = opts.lines.map((l) =>
    `<tr><td style="padding:6px 0;border-bottom:1px dashed #e2d3b6">${esc(l.title)}</td><td align="right" style="padding:6px 0;border-bottom:1px dashed #e2d3b6;white-space:nowrap">${formatMNT(l.lineTotal)}</td></tr>`).join('')
  const html = layout(`
<h1 style="font-size:22px;margin:0 0 8px">${mn ? 'Баярлалаа! Таны захиалга бэлэн боллоо.' : 'Thank you! Your order is ready.'}</h1>
<p>${mn ? 'Захиалга' : 'Order'} <b>${esc(opts.orderNo)}</b></p>
<table role="presentation" width="100%" style="font-size:15px">${rows}
<tr><td style="padding:8px 0"><b>${mn ? 'Нийт' : 'Total'}</b></td><td align="right"><b>${formatMNT(opts.total)}</b></td></tr></table>
${button(link, mn ? 'Файлаа татах' : 'Download your files')}
<p style="font-size:14px;color:#555b75">${mn
  ? 'Линк 24 цаг хүчинтэй, файл бүрийг 5 удаа татна. Дараа нь “Миний татаж авсан” хэсгээр энэ имэйлээрээ нэвтэрч дахин татах боломжтой.'
  : 'The link works for 24 hours, up to 5 downloads per file. Later, sign in to My Downloads with this email to download again.'}</p>
<p style="font-size:14px;color:#555b75">${mn ? 'Хэвлэхдээ “100%” эсвэл “Actual size” сонгоорой.' : 'When printing, choose “100%” or “Actual size”.'}</p>`)
  await send(opts.to, mn ? `Таны Tezard.OS захиалга ${opts.orderNo}` : `Your Tezard.OS order ${opts.orderNo}`, html)
}

export async function sendTransferInstructions(opts: {
  to: string; locale: Locale; orderNo: string; total: number; bank: { bank_name: string; account_name: string; account_number: string; iban: string }
}) {
  const mn = opts.locale === 'mn'
  const b = opts.bank
  const html = layout(`
<h1 style="font-size:22px;margin:0 0 8px">${mn ? 'Дансаар шилжүүлэх заавар' : 'Bank transfer details'}</h1>
<p>${mn ? 'Доорх данс руу яг энэ дүнг шилжүүлж, гүйлгээний утгад захиалгын дугаараа бичнэ үү.' : 'Transfer exactly this amount and write your order number as the reference.'}</p>
<table role="presentation" style="font-size:15px">
<tr><td style="padding:4px 12px 4px 0">${mn ? 'Банк' : 'Bank'}</td><td><b>${esc(b.bank_name)}</b></td></tr>
<tr><td style="padding:4px 12px 4px 0">${mn ? 'Хүлээн авагч' : 'Account name'}</td><td><b>${esc(b.account_name)}</b></td></tr>
<tr><td style="padding:4px 12px 4px 0">${mn ? 'Данс' : 'Account'}</td><td><b>${esc(b.account_number)}</b></td></tr>
<tr><td style="padding:4px 12px 4px 0">IBAN</td><td><b>${esc(b.iban)}</b></td></tr>
<tr><td style="padding:4px 12px 4px 0">${mn ? 'Дүн' : 'Amount'}</td><td><b>${formatMNT(opts.total)}</b></td></tr>
<tr><td style="padding:4px 12px 4px 0">${mn ? 'Гүйлгээний утга' : 'Reference'}</td><td><b>${esc(opts.orderNo)}</b></td></tr></table>
<p style="font-size:14px;color:#555b75">${mn ? 'Шилжүүлгийг баталгаажуулмагц татах линк энэ хаяг руу очно.' : 'We’ll email your download link as soon as we confirm the transfer.'}</p>`)
  await send(opts.to, mn ? `Шилжүүлгийн заавар ${opts.orderNo}` : `Transfer details for ${opts.orderNo}`, html)
}

export async function sendAdminNotice(subject: string, text: string) {
  const to = env.adminEmail()
  if (to) await send(to, subject, layout(`<p>${esc(text)}</p>`))
}
