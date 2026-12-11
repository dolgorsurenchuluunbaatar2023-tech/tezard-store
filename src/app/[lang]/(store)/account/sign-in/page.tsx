import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getDict, getLocale } from '@/lib/i18n'
import { pageMeta } from '@/lib/seo'
import { SignInForm } from '@/components/SignInForm'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = getDict(locale)
  return pageMeta({ locale, path: '/account/sign-in', title: t.account.signIn, description: t.account.signInLead, noindex: true })
}

export default async function SignIn(props: PageProps<'/[lang]/account/sign-in'>) {
  const locale = await getLocale()
  const t = getDict(locale)
  return (
    <div className="narrow">
      <h1>{t.account.signIn}</h1>
      <p>{t.account.signInLead}</p>
      <Suspense fallback={<SignInForm locale={locale} />}>
        <WithNext {...props} locale={locale} />
      </Suspense>
    </div>
  )
}

async function WithNext({ searchParams, locale }: PageProps<'/[lang]/account/sign-in'> & { locale: 'mn' | 'en' }) {
  const sp = await searchParams
  return <SignInForm locale={locale} next={typeof sp.next === 'string' ? sp.next : undefined} />
}
