// src/lib/firebase-admin.ts
import admin from 'firebase-admin';

// Check if the app is already initialized to prevent errors
if (!admin.apps.length) {
  const serviceAccountEnv = process.env.NIXCON_FISCAL_SERVICE_ACCOUNT;

  // Only attempt to initialize if the service account variable is present.
  // This is crucial for the Next.js build process, which doesn't have access to server-side secrets.
  if (serviceAccountEnv) {
    try {
      // Determine if the service account is a stringified JSON or an object
      const serviceAccount = typeof serviceAccountEnv === 'string' 
        ? JSON.parse(serviceAccountEnv) 
        : serviceAccountEnv;

      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } catch (error) {
      console.error('Firebase Admin SDK Initialization Error:', error);
    }
  } else {
    console.log('NIXCON_FISCAL_SERVICE_ACCOUNT not found, skipping Firebase Admin initialization.');
  }
}

export default admin;
