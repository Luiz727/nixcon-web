// src/app/api/profiles/route.ts
import { type NextRequest, NextResponse } from 'next/server';
import admin from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function POST(request: NextRequest) {
  console.log('API Route /api/profiles: Received POST request.');
  try {
    const authorization = request.headers.get('Authorization');
    if (!authorization?.startsWith('Bearer ')) {
      console.error('API Route /api/profiles: No Bearer token found.');
      return NextResponse.json({ error: 'Unauthorized - No token provided' }, { status: 401 });
    }

    const idToken = authorization.split('Bearer ')[1];
    console.log('API Route /api/profiles: Token received, attempting verification.');

    // Check if the admin app is initialized before trying to use it
    if (!admin.apps.length) {
        console.error('API Route /api/profiles: CRITICAL - Firebase Admin SDK is not initialized.');
        return NextResponse.json(
            { error: 'Server configuration error. Firebase Admin not available.' }, 
            { status: 500 }
        );
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    console.log('API Route /api/profiles: Token verified successfully for UID:', decodedToken.uid);
    const { uid, email } = decodedToken;

    const client = await pool.connect();
    try {
      console.log(`API Route /api/profiles: Inserting profile for UID: ${uid}`);
      const query = 'INSERT INTO profiles (id, email) VALUES ($1, $2) RETURNING *';
      const values = [uid, email];
      const result = await client.query(query, values);
      console.log(`API Route /api/profiles: Profile created successfully for UID: ${uid}`);
      
      return NextResponse.json(result.rows[0], { status: 201 });

    } catch (dbError: any) {
      console.error(`API Route /api/profiles: Database error for UID ${uid}:`, dbError);
      if (dbError.code === '23505') {
        return NextResponse.json({ error: 'Profile already exists.' }, { status: 409 });
      }
      return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    } finally {
      client.release();
    }

  } catch (error: any) {
    console.error('API Route /api/profiles: TOKEN VERIFICATION FAILED:', {
      errorCode: error.code,
      errorMessage: error.message,
    });
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 401 });
  }
}
