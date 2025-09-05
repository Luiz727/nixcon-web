import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db'; // Assuming your db connection pool is here

export async function POST(req: NextRequest) {
  try {
    const { id, email } = await req.json();

    if (!id || !email) {
      return NextResponse.json({ error: 'Missing user ID or email' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      const query = 'INSERT INTO profiles (id, email) VALUES ($1, $2)';
      await client.query(query, [id, email]);
      return NextResponse.json({ message: 'Profile created successfully' }, { status: 201 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error creating profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
