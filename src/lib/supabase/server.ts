import 'server-only'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

/** Per-request client that acts as the signed-in user (reads auth cookies). */
export async function userClient() {
  const store = await cookies()
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options))
        } catch {
          // called from a Server Component: the proxy refreshes the session instead
        }
      },
    },
  })
}

export async function getUser() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null
  const supabase = await userClient()
  const { data } = await supabase.auth.getUser()
  return data.user
}

export async function isAdmin(): Promise<boolean> {
  const user = await getUser()
  if (!user) return false
  const supabase = await userClient()
  const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  return data?.role === 'admin'
}
