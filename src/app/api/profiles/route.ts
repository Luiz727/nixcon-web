// src/app/api/profiles/route.ts
import { type NextRequest, NextResponse } from 'next/server';
import { getAdminAuth } from '@/lib/firebase-admin';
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

    const decodedToken = await getAdminAuth().verifyIdToken(idToken);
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
      // PostgreSQL error code for unique violation
      if (dbError.code === '23505') { 
        // This is not an error, it just means the profile is already there. 
        // We can fetch the existing profile and return it.
        console.log(`API Route /api/profiles: Profile for UID ${uid} already exists. Fetching it.`);
        const fetchQuery = 'SELECT * FROM profiles WHERE id = $1';
        const fetchResult = await client.query(fetchQuery, [uid]);
        return NextResponse.json(fetchResult.rows[0], { status: 200 });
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
    // The new initializeFirebaseAdmin throws specific errors, let's forward them.
    if (error.message.includes('Firebase Admin SDK')) {
        return NextResponse.json({ error: 'Server configuration error.' }, { status: 500 });
    }
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 401 });
  }
}
