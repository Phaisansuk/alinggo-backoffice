import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED_ROUTES = ['/owner', '/admin', '/marketer', '/surveyor'];
const AUTH_ROUTE = '/login';

export function middleware(request: NextRequest) {
  // const { pathname } = request.nextUrl;
  // const token = request.cookies.get('auth-token')?.value;
  // const isProtectedRoute = PROTECTED_ROUTES.some((route) => pathname.startsWith(route));

  // if (isProtectedRoute && !token) {
  //   const url = request.nextUrl.clone();
  //   url.pathname = AUTH_ROUTE;
  //   return NextResponse.redirect(url);
  // }

  // if (pathname.startsWith(AUTH_ROUTE) && token) {
  //   const url = request.nextUrl.clone();
  //   url.pathname = '/owner'; // Redirect to a default dashboard
  //   return NextResponse.redirect(url);
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ['/owner/:path*', '/admin/:path*', '/marketer/:path*', '/surveyor/:path*', '/login'],
};