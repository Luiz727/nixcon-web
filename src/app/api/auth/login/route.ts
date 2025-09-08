import { auth } from 'firebase-admin';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

// NOTE: The admin app is initialized automatically by importing from '@/lib/firebase-admin'
// in one of the other files used by this route.

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const idToken = body.idToken;

    if (!idToken) {
      return NextResponse.json({ status: 'error', message: 'ID token is missing.' }, { status: 400 });
    }

    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days

    const sessionCookie = await auth().createSessionCookie(idToken, { expiresIn });
    (await cookies()).set('session', sessionCookie, {
      maxAge: expiresIn,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      sameSite: 'lax',
    });

    return NextResponse.json({ status: 'success' });
  } catch (error) {
    console.error('Session Login Error:', error);
    // The admin SDK might not be initialized during build, which can cause errors.
    // We check the error code to provide a more specific message.
    // @ts-ignore
    if (error.code === 'app/no-app') {
        return NextResponse.json(
            { status: 'error', message: 'Firebase Admin SDK not initialized.' }, 
            { status: 500 }
        );
    }
    return NextResponse.json({ status: 'error', message: 'Failed to create session' }, { status: 401 });
  }
}
