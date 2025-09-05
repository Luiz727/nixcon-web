'''
// src/app/api/companies/route.ts
import { NextResponse } from 'next/server';
import { Pool } from 'pg';
import { auth } from '@/lib/firebase-admin'; // We will create this helper next

// Initialize pg Pool
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: Number(process.env.DB_PORT) || 5432,
});

export async function POST(request: Request) {
  let decodedToken;
  try {
    // First, we get the user session from the request headers
    const token = request.headers.get('Authorization')?.split('Bearer ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    decodedToken = await auth.verifyIdToken(token);
  } catch (error) {
    console.error('Error verifying auth token:', error);
    return NextResponse.json({ error: 'Invalid token' }, { status: 403 });
  }

  const { uid } = decodedToken;
  const { name } = await request.json();

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json({ error: 'Company name is required' }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Get the profile_id from the user's firebase_uid
    const profileResult = await client.query(
      'SELECT id FROM profiles WHERE firebase_uid = $1',
      [uid]
    );

    if (profileResult.rows.length === 0) {
      throw new Error('User profile not found in database.');
    }
    const profileId = profileResult.rows[0].id;

    // 2. Insert the new company
    const companyInsertResult = await client.query(
      'INSERT INTO companies (name) VALUES ($1) RETURNING id, name',
      [name.trim()]
    );
    const newCompany = companyInsertResult.rows[0];

    // 3. Create the association in user_companies
    await client.query(
      'INSERT INTO user_companies (profile_id, company_id, role) VALUES ($1, $2, $3)',
      [profileId, newCompany.id, 'admin']
    );

    await client.query('COMMIT');
    
    console.log(`Company "${newCompany.name}" created and associated with profile ${profileId}`);
    return NextResponse.json(newCompany);

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating company:', error);
    return NextResponse.json({ error: 'Failed to create company' }, { status: 500 });
  } finally {
    client.release();
  }
}
'''