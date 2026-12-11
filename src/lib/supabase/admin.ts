import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { env } from '../env'

/**
 * Service-role client. Bypasses row-level security, so it is used only in server code
 * that has already checked who is asking (checkout, webhooks, downloads, admin actions).
 */
export function serviceClient() {
  return createClient(env.supabaseUrl(), env.supabaseServiceKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
