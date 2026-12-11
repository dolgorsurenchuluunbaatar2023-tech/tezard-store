'use client'
import { useEffect } from 'react'

/** Remembers where a visitor came from (utm_source or fbclid) so orders show which ads work. */
export function UtmCapture() {
  useEffect(() => {
    try {
      const q = new URLSearchParams(location.search)
      const src = q.get('utm_source') || (q.get('fbclid') ? 'facebook' : '') || (q.get('ttclid') ? 'tiktok' : '')
      if (src && !sessionStorage.getItem('tz_utm')) sessionStorage.setItem('tz_utm', src.slice(0, 100))
    } catch { /* ignore */ }
  }, [])
  return null
}
