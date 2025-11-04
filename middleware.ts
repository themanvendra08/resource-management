import { getToken } from 'next-auth/jwt';
import { NextResponse, NextRequest } from 'next/server';

export default async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const path = req.nextUrl.pathname;

  // Protect authenticated routes
  if (!token && path !== '/login' && path !== '/register') {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Admin-only routes
  if (path.startsWith('/settings') && token?.role !== 'Admin') {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api/auth|_next/static|_next/image|favicon.ico|login|register).*)',
  ],
};
