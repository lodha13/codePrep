import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase-admin';

export const runtime = 'nodejs';

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const protectedRoutes = ['/admin', '/candidate', '/quiz', '/results'];
    const publicRoutes = ['/quiz/thank-you'];
    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route)) && !publicRoutes.includes(pathname);

    if (!isProtectedRoute) return NextResponse.next();

    const sessionCookie = request.cookies.get('__session')?.value;

    if (!sessionCookie) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
        const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
        if (!decoded.email?.endsWith('@bounteous.com')) {
            const response = NextResponse.redirect(new URL('/login', request.url));
            response.cookies.set('__session', '', { maxAge: 0, path: '/' });
            return response;
        }
        return NextResponse.next();
    } catch {
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.set('__session', '', { maxAge: 0, path: '/' });
        return response;
    }
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
