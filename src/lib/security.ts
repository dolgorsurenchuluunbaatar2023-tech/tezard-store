import 'server-only'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { headers } from 'next/headers'
import { env } from './env'
import { serviceClient } from './supabase/admin'

/** Long random secret for a buyer's order link. Only its hash is stored. */
export const newAccessToken = () => randomBytes(24).toString('base64url')

export const hashToken = (token: string) => createHash('sha256').update(`${env.hashSalt()}:${token}`).digest('hex')

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a)
  const bb = Buffer.from(b)
  return ab.length === bb.length && timingSafeEqual(ab, bb)
}

export function tokenMatches(token: string | null | undefined, hash: string): boolean {
  if (!token) return false
  return safeEqual(hashToken(token), hash)
}

/** Client IP, hashed so we never store raw addresses. */
export async function ipHash(): Promise<string> {
  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  return createHash('sha256').update(`${env.hashSalt()}:ip:${ip}`).digest('hex').slice(0, 32)
}

/** Returns true if allowed. Uses a Postgres function, so no extra service is needed. */
export async function rateLimit(bucket: string, limit: number, windowSeconds: number, id?: string): Promise<boolean> {
  const key = `${bucket}:${id ?? (await ipHash())}`
  const { data, error } = await serviceClient().rpc('rate_limit_hit', {
    p_key: key, p_limit: limit, p_window_seconds: windowSeconds,
  })
  if (error) {
    console.error('rate limit check failed', error.message)
    return true // fail open so a database hiccup never blocks a paying customer
  }
  return data === true
}
