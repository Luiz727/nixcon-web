// src/lib/firebase-admin.ts
import admin from 'firebase-admin';

if (!admin.apps.length) {
  console.log('Firebase Admin: Attempting to initialize...');
  const serviceAccountEnv = process.env.NIXCON_FISCAL_SERVICE_ACCOUNT;

  if (serviceAccountEnv) {
    try {
      console.log('Firebase Admin: Service account variable found, attempting to parse...');
      const serviceAccount = JSON.parse(serviceAccountEnv);
      
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });

      console.log('Firebase Admin: SDK initialized successfully!');

    } catch (e: any) {
      console.error('Firebase Admin: FATAL - Error parsing or initializing:', {
        message: e.message,
        // Log a small, non-sensitive part of the env var to check for obvious errors
        envVarStart: serviceAccountEnv.slice(0, 30) + '...',
      });
    }
  } else {
    console.log('Firebase Admin: Service account variable not found. Skipping for build.');
  }
} else {
  console.log('Firebase Admin: SDK already initialized.');
}

export default admin;
