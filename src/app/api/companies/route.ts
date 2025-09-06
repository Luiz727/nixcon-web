// src/app/api/companies/route.ts
import { NextResponse, NextRequest } from 'next/server';
import { pool } from '@/lib/db';
import { getAdminAuth } from '@/lib/firebase-admin';

// Rota para CRIAR uma nova empresa
export async function POST(request: NextRequest) {
  let decodedToken;
  try {
    const token = request.headers.get('Authorization')?.split('Bearer ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // Usa a nova função singleton para garantir a inicialização
    decodedToken = await getAdminAuth().verifyIdToken(token);
  } catch (error: any) {
    console.error('Error verifying auth token:', error);
    if (error.message.includes('Firebase Admin')) {
        return NextResponse.json({ error: 'Server configuration error.' }, { status: 500 });
    }
    return NextResponse.json({ error: 'Invalid token' }, { status: 403 });
  }

  const { uid: profileId } = decodedToken; // O Firebase UID é o profile ID
  const { name } = await request.json();

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json({ error: 'Company name is required' }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Insere a nova empresa
    const companyInsertResult = await client.query(
      'INSERT INTO companies (name) VALUES ($1) RETURNING id, name',
      [name.trim()]
    );
    const newCompany = companyInsertResult.rows[0];

    // 2. Cria a associação na tabela user_companies
    await client.query(
      'INSERT INTO user_companies (profile_id, company_id, role) VALUES ($1, $2, $3)',
      [profileId, newCompany.id, 'admin']
    );

    await client.query('COMMIT');
    
    console.log(`Empresa \"${newCompany.name}\" criada e associada ao perfil ${profileId}`);
    return NextResponse.json(newCompany);

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Erro ao criar empresa:', error);
    return NextResponse.json({ error: 'Falha ao criar empresa' }, { status: 500 });
  } finally {
    client.release();
  }
}
