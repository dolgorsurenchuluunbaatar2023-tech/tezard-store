import 'server-only'
import { createClient } from '@supabase/supabase-js'

/** Cookie-free anon client. Safe inside 'use cache' functions; sees only public rows (RLS). */
export function publicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
