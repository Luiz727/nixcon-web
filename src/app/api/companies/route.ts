// src/app/api/companies/route.ts
import { NextResponse, NextRequest } from 'next/server';
import { Pool } from 'pg';
import admin from '@/lib/firebase-admin';

// Use the connection string from environment variables
const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
});

export async function POST(request: NextRequest) {
  let decodedToken;
  try {
    const token = request.headers.get('Authorization')?.split('Bearer ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    decodedToken = await admin.auth().verifyIdToken(token);
  } catch (error) {
    console.error('Error verifying auth token:', error);
    return NextResponse.json({ error: 'Invalid token' }, { status: 403 });
  }

  const { uid: profileId } = decodedToken; // The Firebase UID is the profile ID
  const { name } = await request.json();

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json({ error: 'Company name is required' }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Insert the new company
    const companyInsertResult = await client.query(
      'INSERT INTO companies (name) VALUES ($1) RETURNING id, name',
      [name.trim()]
    );
    const newCompany = companyInsertResult.rows[0];

    // 2. Create the association in user_companies using the profileId (Firebase UID)
    await client.query(
      'INSERT INTO user_companies (profile_id, company_id, role) VALUES ($1, $2, $3)',
      [profileId, newCompany.id, 'admin'] // Use profileId directly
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
