import 'server-only'
import { redirect } from 'next/navigation'
import { getUser, userClient } from './supabase/server'
import { serviceClient } from './supabase/admin'

export async function adminStatus(): Promise<'ok' | 'signed-out' | 'not-admin'> {
  const user = await getUser()
  if (!user) return 'signed-out'
  const supabase = await userClient()
  const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  return data?.role === 'admin' ? 'ok' : 'not-admin'
}

/** Every admin page, action and route calls this first. */
export async function requireAdmin() {
  const user = await getUser()
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent('/admin')}`)
  const supabase = await userClient()
  const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (data?.role !== 'admin') throw new Error('Not allowed')
  return { user, db: serviceClient() }
}
