// src/app/api/profiles/route.ts
import { type NextRequest, NextResponse } from 'next/server';
import admin from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    // 1. Verify Firebase token
    const authorization = request.headers.get('Authorization');
    if (!authorization?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const idToken = authorization.split('Bearer ')[1];
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { uid, email } = decodedToken;

    // 2. Insert profile into PostgreSQL
    const client = await pool.connect();
    try {
      const query = 'INSERT INTO profiles (id, email) VALUES ($1, $2) RETURNING *';
      const values = [uid, email];
      const result = await client.query(query, values);
      
      return NextResponse.json(result.rows[0], { status: 201 }); // 201 Created

    } catch (dbError: any) {
      console.error('Database error while creating profile:', dbError);
      // Handle potential duplicate entries gracefully
      if (dbError.code === '23505') { // unique_violation
        return NextResponse.json({ error: 'Profile already exists.' }, { status: 409 }); // 409 Conflict
      }
      return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error verifying token or creating profile:', error);
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 401 });
  }
}
