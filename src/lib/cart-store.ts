'use client'
import { useSyncExternalStore } from 'react'

/** The cart lives in the browser (localStorage). Prices are re-checked on the server at checkout. */
export type CartItem = { id: string; slug: string; title_mn: string; title_en: string; price: number; image: string }

const KEY = 'tz_cart_v1'
const listeners = new Set<() => void>()
let cache: CartItem[] | null = null
const EMPTY: CartItem[] = []

function read(): CartItem[] {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || '[]')
    if (!Array.isArray(cache)) cache = []
  } catch {
    cache = []
  }
  return cache!
}

function write(items: CartItem[]) {
  cache = items
  try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* private mode */ }
  listeners.forEach((l) => l())
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { cache = null; listeners.forEach((l) => l()) }
  })
}

export const cart = {
  add(item: CartItem) { const cur = read(); if (!cur.some((i) => i.id === item.id)) write([...cur, item]) },
  remove(id: string) { write(read().filter((i) => i.id !== id)) },
  clear() { write([]) },
  has(id: string) { return read().some((i) => i.id === id) },
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb) },
    read,
    () => EMPTY,
  )
}
