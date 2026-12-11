import Link from 'next/link'
import Image from 'next/image'
import { mediaUrl } from '@/lib/media'
import { pick } from '@/lib/format'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { Dict } from '@/lib/i18n/mn'
import type { ProductFull } from '@/lib/types'
import { Price } from './Price'

export function ProductCard({ p, locale, t, priority = false, tag }: { p: ProductFull; locale: Locale; t: Dict; priority?: boolean; tag?: string }) {
  const img = p.images.find((i) => i.kind === 'gallery') ?? p.images[0]
  const title = pick(p, 'title', locale)
  return (
    <Link className="pcard" href={localePath(locale, `/products/${p.slug}`)}>
      <div className="img">
        {img && (
          <Image src={mediaUrl(img.path)} alt={pick(img, 'alt', locale) || title} width={600} height={600}
            sizes="(min-width:1040px) 280px, (min-width:700px) 33vw, 50vw" priority={priority} />
        )}
      </div>
      {tag && <span className="tag">{tag}</span>}
      {!tag && p.compare_at_mnt && p.compare_at_mnt > p.price_mnt && (
        <span className="tag red">−{Math.round((1 - p.price_mnt / p.compare_at_mnt) * 100)}%</span>
      )}
      <div className="body">
        <h3>{title}</h3>
        <span className="meta">
          {p.age_min != null && p.age_max != null && t.product.ageRange(p.age_min, p.age_max)}
          {p.page_count ? ` · ${t.product.pagesN(p.page_count)}` : ''}
        </span>
        <div className="price"><Price value={p.price_mnt} compareAt={p.compare_at_mnt} freeLabel={t.common.free} /></div>
      </div>
    </Link>
  )
}
