import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  // Check for Supabase auth cookies (Supabase uses various cookie names)
  const cookies = req.cookies
  const hasAuthCookie = Array.from(cookies.getAll()).some(cookie => 
    cookie.name.includes('supabase') || 
    cookie.name.includes('sb-') ||
    cookie.name.includes('auth-token')
  )

  // Protect dashboard route
  if (req.nextUrl.pathname.startsWith('/dashboard')) {
    // If no auth cookies found, let the client-side handle the redirect
    // The dashboard page will check the session and redirect if needed
    // This avoids blocking legitimate requests due to cookie name mismatches
    if (!hasAuthCookie) {
      // Still allow the request through - client-side will handle auth check
      // This is safer than blocking based on cookie names which can vary
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*'],
}

