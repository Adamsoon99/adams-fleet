import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const { pathname } = req.nextUrl

  // Boss routes: require Supabase auth
  if (pathname.startsWith('/boss/') && pathname !== '/boss/login') {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => req.cookies.getAll(),
          setAll: (cookies: { name: string; value: string; options?: Record<string, unknown> }[]) => cookies.forEach(({ name, value, options }) => res.cookies.set(name, value, options as Parameters<typeof res.cookies.set>[2])),
        },
      }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.redirect(new URL('/boss/login', req.url))
  }

  // Driver routes: require driver_id cookie
  if (pathname.startsWith('/driver/') && pathname !== '/driver/login') {
    const driverId = req.cookies.get('driver_id')?.value
    if (!driverId) return NextResponse.redirect(new URL('/driver/login', req.url))
  }

  return res
}

export const config = {
  matcher: ['/boss/:path*', '/driver/:path*'],
}
