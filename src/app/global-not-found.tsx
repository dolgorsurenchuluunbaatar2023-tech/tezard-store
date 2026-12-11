import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = { title: 'Хуудас олдсонгүй · Page not found · Tezard.OS' }

export default function GlobalNotFound() {
  return (
    <html lang="mn">
      <body>
        <div className="narrow" style={{ textAlign: 'center', paddingBlock: 80 }}>
          <h1>Хуудас олдсонгүй</h1>
          <p>Page not found</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="btn" href="/">Нүүр хуудас · Home</a>
        </div>
      </body>
    </html>
  )
}
