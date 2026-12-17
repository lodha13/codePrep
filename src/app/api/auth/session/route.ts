import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase-admin';

export async function POST(request: NextRequest) {
    try {
        const { idToken } = await request.json();
        if (!idToken) return NextResponse.json({ error: 'ID token required' }, { status: 400 });

        const decoded = await adminAuth.verifyIdToken(idToken);
        if (!decoded.email?.endsWith('@bounteous.com')) {
            return NextResponse.json({ error: 'Unauthorized domain' }, { status: 403 });
        }

        const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days in ms
        const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

        const response = NextResponse.json({ success: true });
        response.cookies.set('__session', sessionCookie, {
            maxAge: expiresIn / 1000,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            sameSite: 'lax',
        });

        return response;
    } catch (error) {
        console.error('Session creation error:', error);
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
}
