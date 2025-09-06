// src/lib/firebase-admin.ts
import admin from 'firebase-admin';

// Function to parse the service account JSON
const getServiceAccount = () => {
  const serviceAccountEnv = process.env.NIXCON_FISCAL_SERVICE_ACCOUNT;

  if (!serviceAccountEnv) {
    throw new Error('The NIXCON_FISCAL_SERVICE_ACCOUNT environment variable is not set.');
  }

  // In production (Firebase App Hosting), the env var is already a parsed object.
  // In local development, it's a string from the .env file.
  if (typeof serviceAccountEnv === 'object') {
    return serviceAccountEnv;
  }
  if (typeof serviceAccountEnv === 'string') {
    try {
      return JSON.parse(serviceAccountEnv);
    } catch (e) {
      throw new Error('Failed to parse the NIXCON_FISCAL_SERVICE_ACCOUNT. Make sure it is a valid JSON string.');
    }
  }
  throw new Error('The NIXCON_FISCAL_SERVICE_ACCOUNT is in an unexpected format.');
};


if (!admin.apps.length) {
  try {
    const serviceAccount = getServiceAccount();
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.error('Firebase admin initialization error:', error);
  }
}

export default admin;
