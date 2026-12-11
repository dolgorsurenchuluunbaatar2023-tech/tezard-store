/** Turns a stored image path into a URL. Paths starting with "/" are files in /public (demo images). */
export function mediaUrl(path: string): string {
  if (!path) return '/og-default.png'
  if (path.startsWith('/') || path.startsWith('http')) return path
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  return `${base}/storage/v1/object/public/product-media/${path}`
}
