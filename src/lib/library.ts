import 'server-only'
import { userClient } from './supabase/server'
import { serviceClient } from './supabase/admin'
import type { Order } from './types'

export type LibraryItem = { orderItemId: string; productId: string; title: string; orderNo: string; boughtAt: string; files: { id: string; name: string }[] }

/** Everything the signed-in buyer owns. Orders come through RLS, so only their own are visible. */
export async function getLibrary(): Promise<{ orders: Order[]; items: LibraryItem[] }> {
  const supabase = await userClient()
  const { data: orders } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200)
  const paid = (orders ?? []).filter((o) => o.status === 'paid') as Order[]
  if (paid.length === 0) return { orders: (orders ?? []) as Order[], items: [] }
  const { data: items } = await supabase.from('order_items').select('id, order_id, product_id, title_snapshot').in('order_id', paid.map((o) => o.id))
  const productIds = [...new Set((items ?? []).map((i) => i.product_id))]
  const { data: files } = await serviceClient().from('product_files').select('id, product_id, file_name').in('product_id', productIds)
  const seen = new Set<string>()
  const lib: LibraryItem[] = []
  for (const i of items ?? []) {
    if (seen.has(i.product_id)) continue // bought twice: show once
    seen.add(i.product_id)
    const o = paid.find((x) => x.id === i.order_id)!
    lib.push({
      orderItemId: i.id, productId: i.product_id, title: i.title_snapshot, orderNo: o.order_no, boughtAt: o.paid_at ?? o.created_at,
      files: (files ?? []).filter((f) => f.product_id === i.product_id).map((f) => ({ id: f.id, name: f.file_name })),
    })
  }
  return { orders: (orders ?? []) as Order[], items: lib }
}
