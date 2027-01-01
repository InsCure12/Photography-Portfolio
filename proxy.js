import { NextResponse } from 'next/server';

// The admin page only exists on the secret address in ADMIN_HOST. Everywhere else, and without that setting, it is a 404.
// The address is kept out of this repository, because the repository is public
export function proxy(request) {
  const secret = request.headers.get('host') === process.env.ADMIN_HOST;
  if (request.nextUrl.pathname === '/') {
    return secret ? NextResponse.redirect(new URL('/admin', `${request.nextUrl.protocol}//${process.env.ADMIN_HOST}`)) : NextResponse.next();
  }
  return secret ? NextResponse.next() : NextResponse.rewrite(new URL('/not-found', request.url));
}

export const config = { matcher: ['/', '/admin/:path*'] };
