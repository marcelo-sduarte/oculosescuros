import { NextResponse, type NextRequest } from 'next/server'

/** payload-totp reads the path from this header in /admin, to avoid a redirect loop. */
export function proxy(request: NextRequest) {
  const response = NextResponse.next()
  response.headers.append('x-pathname', request.nextUrl.pathname)
  return response
}

export const config = { matcher: ['/admin/:path*'] }
