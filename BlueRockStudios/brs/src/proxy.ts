import { NextResponse, type NextRequest } from 'next/server';
import { isAdmin } from './lib/auth';
export function proxy(req: NextRequest) {
  return isAdmin(req.headers.get('authorization')) ? NextResponse.next() : new NextResponse('Sign in required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Studio admin"' } });
}
export const config = { matcher: ['/admin/:path*', '/admin-preview/:path*'] };
