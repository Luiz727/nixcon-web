'use server';

import { cookies } from 'next/headers';
import { getAdminAuth } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

interface Company {
  id: string;
  name: string;
}

// This function runs on the server and is protected by Firebase Auth
export async function getCompaniesForUser(): Promise<Company[]> {
  try {
    // 1. Get the session cookie
    const sessionCookie = (await cookies()).get('session')?.value || '';

    // 2. Verify the session cookie with Firebase Admin
    const decodedClaims = await getAdminAuth().verifySessionCookie(sessionCookie, true /** checkRevoked */);
    const firebaseUid = decodedClaims.uid;

    // 3. Query the database for companies linked to the user's Firebase UID
    const client = await pool.connect();
    try {
      const res = await client.query(
        `SELECT c.id, c.name FROM companies c
         JOIN user_companies uc ON c.id = uc.company_id
         JOIN profiles p ON uc.profile_id = p.id
         WHERE p.id = $1 -- The 'profiles.id' should match the Firebase UID
         ORDER BY c.name`,
        [firebaseUid]
      );
      return res.rows;
    } finally {
      client.release();
    }
  } catch (error) {
    // Session cookie is invalid or expired. Handled by the client.
    console.log('Error fetching companies for user (session might be expired):', error);
    return [];
  }
}
