'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { adminMarkPaid, adminResendLink, adminSetOrderStatus } from '@/lib/admin-actions'

export function OrderActions({ id, status }: { id: string; status: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState('')
  const [confirmPaid, setConfirmPaid] = useState(false)
  const run = (fn: () => Promise<unknown>, done: string) => start(async () => { await fn(); setMsg(done); router.refresh() })
  return (
    <div className="panel">
      <h2>Actions</h2>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {['awaiting_transfer', 'pending', 'held', 'expired'].includes(status) && (
          confirmPaid
            ? <><button className="btn" disabled={pending} onClick={() => run(() => adminMarkPaid(id), 'Marked as paid. The buyer has been emailed their download link.')}>Yes, I received the money</button>
                <button className="btn ghost" onClick={() => setConfirmPaid(false)}>Cancel</button></>
            : <button className="btn" onClick={() => setConfirmPaid(true)}>Mark as paid</button>
        )}
        {status === 'paid' && <button className="btn blue" disabled={pending} onClick={() => run(() => adminResendLink(id), 'New download link sent (24h, 5 downloads).')}>Resend download link</button>}
        {status === 'paid' && <button className="btn ghost" disabled={pending} onClick={() => run(() => adminSetOrderStatus(id, 'refunded'), 'Marked as refunded and downloads stopped. Return the money from your bank or QPay merchant panel.')}>Mark refunded</button>}
        {['awaiting_transfer', 'pending'].includes(status) && <button className="btn ghost" disabled={pending} onClick={() => run(() => adminSetOrderStatus(id, 'cancelled'), 'Order cancelled.')}>Cancel order</button>}
      </div>
      {msg && <p className="note blue" role="status" style={{ marginTop: 12 }}>{msg}</p>}
    </div>
  )
}
