import mn from './mn'
import en from './en'
import type { Locale } from './config'

/** Dictionary for client components (functions in it can't be passed as props from the server). */
export const dict = (locale: Locale) => (locale === 'en' ? en : mn)
