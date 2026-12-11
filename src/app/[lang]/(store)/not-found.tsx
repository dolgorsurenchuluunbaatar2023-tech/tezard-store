import Link from 'next/link'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'

export default async function NotFound() {
  const locale = await getLocale()
  const t = getDict(locale)
  return (
    <div className="narrow" style={{ textAlign: 'center', paddingBlock: 60 }}>
      <h1>{t.notFound.title}</h1>
      <p>{t.notFound.lead}</p>
      <Link className="btn" href={localePath(locale, '/')}>{t.notFound.home}</Link>
    </div>
  )
}
