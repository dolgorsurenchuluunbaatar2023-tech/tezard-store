import type { Metadata } from 'next'
import { getContact } from '@/lib/catalog'
import { getLocale } from '@/lib/i18n'
import { pageMeta, jsonLd } from '@/lib/seo'
import { faq, pages, type InfoKey } from '@/content/pages'

export async function infoMeta(key: InfoKey): Promise<Metadata> {
  const locale = await getLocale()
  const p = pages[locale][key]
  return pageMeta({ locale, path: `/${key}`, title: p.title, description: p.description })
}

export async function InfoPage({ k }: { k: InfoKey }) {
  const locale = await getLocale()
  const p = pages[locale][k]
  const c = await getContact()
  return (
    <div className="wrap section prose" style={{ paddingTop: 28 }}>
      <h1>{p.title}</h1>
      {k === 'faq' ? (
        <div className="faq">
          <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org', '@type': 'FAQPage',
            mainEntity: faq[locale].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
          })} />
          {faq[locale].map(([q, a]) => (<details key={q}><summary>{q}</summary><div>{a}</div></details>))}
        </div>
      ) : p.body(c)}
    </div>
  )
}
