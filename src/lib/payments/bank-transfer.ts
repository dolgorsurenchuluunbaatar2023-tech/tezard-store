import 'server-only'
import type { PaymentProvider } from './types'

/** Manual bank transfer: the buyer transfers, the admin presses "Mark as paid". */
export const bankTransfer: PaymentProvider = {
  id: 'bank_transfer',
  currencies: ['MNT'],
  async createPayment() {
    return { kind: 'manual', providerRef: null }
  },
  async checkStatus() {
    return { status: 'pending' } // only an admin can confirm
  },
}
