import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { getCategories, getSellableProducts, getThemes } from '@/lib/catalog'
import { filterProducts, type Filters } from '@/lib/filter'
import { pick } from '@/lib/format'
import { pageMeta } from '@/lib/seo'
import { ProductCard } from '@/components/ProductCard'
import type { Dict } from '@/lib/i18n/mn'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = getDict(locale)
  return pageMeta({
    locale, path: '/products', title: t.catalog.title,
    description: locale === 'mn' ? 'Хүүхдийн хэвлэх гар урлалын багц, будгийн ном, хэвлэх материалыг нас, сэдэв, үнээр шүүж үзээрэй.' : 'Browse printable craft kits, coloring books and printables by age, theme and price.',
  })
}

export default async function Catalog(props: PageProps<'/[lang]/products'>) {
  const locale = await getLocale()
  const t = getDict(locale)
  const [categories, themes] = await Promise.all([getCategories(), getThemes()])
  return (
    <div className="wrap">
      <h1 style={{ marginTop: 24 }}>{t.catalog.title}</h1>
      <div className="catalog">
        <Suspense fallback={<FilterForm t={t} locale={locale} categories={categories} themes={themes} f={{}} />}>
          <FiltersFromParams {...props} t={t} locale={locale} categories={categories} themes={themes} />
        </Suspense>
        <Suspense fallback={<p className="muted">{t.common.loading}</p>}>
          <Results searchParams={props.searchParams} t={t} locale={locale} />
        </Suspense>
      </div>
    </div>
  )
}

const readFilters = async (sp: PageProps<'/[lang]/products'>['searchParams']): Promise<Filters> => {
  const s = await sp
  const one = (k: string) => { const v = s[k]; return (Array.isArray(v) ? v[0] : v)?.slice(0, 80) || undefined }
  return { q: one('q'), category: one('category'), theme: one('theme'), age: one('age'), price: one('price'), sort: one('sort') }
}

async function FiltersFromParams(props: PageProps<'/[lang]/products'> & FormProps) {
  return <FilterForm {...props} f={await readFilters(props.searchParams)} />
}

async function Results({ searchParams, t, locale }: { searchParams: PageProps<'/[lang]/products'>['searchParams']; t: Dict; locale: Locale }) {
  const f = await readFilters(searchParams)
  const list = filterProducts(await getSellableProducts(), f)
  return (
    <section aria-live="polite">
      <p className="muted" style={{ marginTop: 0 }}>{t.catalog.results(list.length)}</p>
      {list.length === 0 ? <p className="note">{t.catalog.none}</p> : (
        <div className="grid">{list.map((p, k) => <ProductCard key={p.id} p={p} locale={locale} t={t} priority={k < 2} />)}</div>
      )}
    </section>
  )
}

type FormProps = { t: Dict; locale: Locale; categories: Awaited<ReturnType<typeof getCategories>>; themes: Awaited<ReturnType<typeof getThemes>> }

function FilterForm({ t, locale, categories, themes, f }: FormProps & { f: Filters }) {
  const radio = (name: keyof Filters, value: string, label: string) => (
    <label className="chip" key={name + value}>
      <input type="radio" name={name} value={value} defaultChecked={(f[name] ?? '') === value} />
      <span>{label}</span>
    </label>
  )
  const body = (
    <form method="get" action={localePath(locale, '/products')} role="search">
      <div className="field">
        <label htmlFor="q">{t.catalog.search}</label>
        <input className="input" id="q" name="q" type="search" placeholder={t.catalog.searchPh} defaultValue={f.q} enterKeyHint="search" />
      </div>
      <fieldset><legend>{t.catalog.category}</legend><div className="chips">{radio('category', '', t.catalog.all)}{categories.map((c) => radio('category', c.slug, pick(c, 'name', locale)))}</div></fieldset>
      <fieldset><legend>{t.catalog.age}</legend><div className="chips">{radio('age', '', t.catalog.all)}{t.catalog.ages.map(([v, l]) => radio('age', v, l))}</div></fieldset>
      <fieldset><legend>{t.catalog.theme}</legend><div className="chips">{radio('theme', '', t.catalog.all)}{themes.map((th) => radio('theme', th.slug, pick(th, 'name', locale)))}</div></fieldset>
      <fieldset><legend>{t.catalog.price}</legend><div className="chips">{radio('price', '', t.catalog.all)}{t.catalog.prices.map(([v, l]) => radio('price', v, l))}</div></fieldset>
      <div className="field">
        <label htmlFor="sort">{t.catalog.sort}</label>
        <select className="input" id="sort" name="sort" defaultValue={f.sort ?? ''}>
          <option value="">{t.catalog.sortNew}</option>
          <option value="popular">{t.catalog.sortPop}</option>
          <option value="price-asc">{t.catalog.sortLow}</option>
          <option value="price-desc">{t.catalog.sortHigh}</option>
        </select>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn blue" type="submit">{t.catalog.apply}</button>
        <Link className="btn ghost" href={localePath(locale, '/products')}>{t.catalog.clear}</Link>
      </div>
    </form>
  )
  const active = Object.values(f).filter(Boolean).length
  return (
    <aside className="filters">
      <details className="filters-mobile" open={active > 0 ? true : undefined}>
        <summary className="btn ghost block">{t.catalog.filters}{active ? ` (${active})` : ''}</summary>
        <div style={{ paddingTop: 12 }}>{body}</div>
      </details>
    </aside>
  )
}
