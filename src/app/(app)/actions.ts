'use server';

import { auth } from 'firebase-admin';
import { cookies } from 'next/headers';
import { initAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

interface Company {
  id: string;
  name: string;
}

export async function getCompaniesForUser(): Promise<Company[]> {
  try {
    await initAdmin();
    const sessionCookie = cookies().get('session')?.value;
    
    if (!sessionCookie) {
      console.log('No session cookie found');
      return [];
    }

    const decodedClaims = await auth().verifySessionCookie(sessionCookie, true);
    const firebaseUid = decodedClaims.uid;

    const client = await pool.connect();
    try {
      const res = await client.query(
        `SELECT c.id, c.name FROM companies c
         JOIN user_companies uc ON c.id = uc.company_id
         JOIN profiles p ON uc.profile_id = p.id
         WHERE p.firebase_uid = $1
         ORDER BY c.name`,
        [firebaseUid]
      );
      return res.rows;
    } finally {
      client.release();
    }
  } catch (error) {
    // This can happen if the cookie is expired or invalid.
    // The client-side will handle the redirect on next auth state change.
    if (error instanceof Error && (error.message.includes('session cookie has been revoked') || error.message.includes('expired'))) {
        console.log('Session cookie invalid, user needs to re-authenticate.');
    } else {
        console.error('Error fetching companies for user:', error);
    }
    return [];
  }
}
