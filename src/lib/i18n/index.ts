import 'server-only'
import { lang } from 'next/root-params'
import { notFound } from 'next/navigation'
import mn from './mn'
import en from './en'
import { isLocale, type Locale } from './config'

export const dictionaries = { mn, en }
export const getDict = (locale: Locale) => dictionaries[locale]

/** Current locale from the [lang] root segment. Works in any server component. */
export async function getLocale(): Promise<Locale> {
  const l = await lang()
  if (!l || !isLocale(l)) notFound()
  return l
}
