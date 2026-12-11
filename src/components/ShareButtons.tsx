'use client'
import { useState } from 'react'

export function ShareButtons({ url, title, labels }: { url: string; title: string; labels: { share: string; copy: string; copied: string } }) {
  const [copied, setCopied] = useState(false)
  const enc = encodeURIComponent(url)
  const native = async () => {
    try { await navigator.share({ title, url }) } catch { /* cancelled */ }
  }
  return (
    <div className="share">
      <a className="btn ghost small" href={`https://www.facebook.com/sharer/sharer.php?u=${enc}`} target="_blank" rel="noopener">Facebook</a>
      <a className="btn ghost small" href={`https://www.facebook.com/dialog/send?link=${enc}&app_id=${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID ?? ''}&redirect_uri=${enc}`} target="_blank" rel="noopener" hidden={!process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}>Messenger</a>
      <button className="btn ghost small" onClick={async () => {
        if (typeof navigator.share === 'function') return native()
        try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ }
      }}>{copied ? labels.copied : labels.share}</button>
    </div>
  )
}
