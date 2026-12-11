import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

/**
 * 1. Language routing: Mongolian is served at the root (/products/...), English under /en.
 *    Internally every page lives in app/[lang]/..., so root paths are rewritten to /mn/...
 * 2. Keeps the Supabase login session fresh on account and admin pages.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  // /mn/... is never a public URL: send it to the clean root version
  if (pathname === '/mn' || pathname.startsWith('/mn/')) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(3) || '/'
    return NextResponse.redirect(url, 308)
  }

  const isEn = pathname === '/en' || pathname.startsWith('/en/')
  let response: NextResponse
  if (isEn) {
    response = NextResponse.next({ request })
  } else {
    const url = request.nextUrl.clone()
    url.pathname = `/mn${pathname === '/' ? '' : pathname}`
    url.search = search
    response = NextResponse.rewrite(url, { request })
  }

  const needsSession = /^\/(en\/)?(account|admin|orders|checkout)(\/|$)/.test(pathname)
  if (needsSession && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value))
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    })
    await supabase.auth.getUser()
  }

  return response
}

export const config = {
  matcher: [
    // everything except API routes, Next internals, metadata files and static files with an extension
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|seed/|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|txt|xml|pdf|woff2?)$).*)',
  ],
}
