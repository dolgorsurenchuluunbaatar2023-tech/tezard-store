import 'server-only'
import { qpay } from './qpay'
import { bankTransfer } from './bank-transfer'
import type { PaymentProvider } from './types'

/** Add new providers here (e.g. stripe) and their keys to .env. */
export const providers = { qpay, bank_transfer: bankTransfer } satisfies Record<string, PaymentProvider>

export type ProviderId = keyof typeof providers
export const getProvider = (id: string): PaymentProvider | null => (id in providers ? providers[id as ProviderId] : null)
