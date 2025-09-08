import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    (await cookies()).delete('session');
    return NextResponse.json({ status: 'success' });
  } catch (error) {
    console.error('Session Logout Error:', error);
    return NextResponse.json({ status: 'error', message: 'Failed to log out' }, { status: 500 });
  }
}
