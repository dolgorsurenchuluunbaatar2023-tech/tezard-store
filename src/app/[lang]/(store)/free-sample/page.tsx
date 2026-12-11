import Image from 'next/image'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { getFreeSample } from '@/lib/catalog'
import { mediaUrl } from '@/lib/media'
import { pick } from '@/lib/format'
import { pageMeta } from '@/lib/seo'
import { SampleForm } from '@/components/SampleForm'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = getDict(locale)
  return pageMeta({ locale, path: '/free-sample', title: t.sample.title, description: t.sample.lead })
}

export default async function FreeSample() {
  const locale = await getLocale()
  const t = getDict(locale)
  const sample = await getFreeSample()
  const img = sample?.images[0]
  return (
    <div className="wrap section" style={{ display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', alignItems: 'center' }}>
      {img && <Image src={mediaUrl(img.path)} alt={pick(img, 'alt', locale)} width={600} height={600} priority style={{ borderRadius: 18 }} />}
      <div>
        <h1>{t.sample.title}</h1>
        <p style={{ fontSize: 18 }}>{t.sample.lead}</p>
        {sample && <p className="muted">{pick(sample, 'title', locale)} · {sample.page_count ? t.product.pagesN(sample.page_count) : 'PDF'}</p>}
        <SampleForm locale={locale} />
      </div>
    </div>
  )
}
